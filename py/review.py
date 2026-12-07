"""Offline code review: flags what a careful Python reviewer would point out.

review(code, returns=()) -> list of {"line", "level", "rule", "msg"}
  level is "warn" (likely a bug or a habit worth fixing), "tip" (more idiomatic way)
  or "info" (style). `returns` names functions the challenge expects to *return* values.
"""
import ast
import builtins
import re

BUILTIN_NAMES = {n for n in dir(builtins) if not n.startswith("_")} - {"copyright", "credits", "license", "exit", "quit", "help"}
SNAKE = re.compile(r"^_{0,2}[a-z][a-z0-9_]*_{0,2}$")
CAPWORDS = re.compile(r"^_?[A-Z][A-Za-z0-9]*$")


def _is_const(node, value):
    return isinstance(node, ast.Constant) and node.value is value


def _depth(node, level=0):
    blocks = (ast.If, ast.For, ast.While, ast.With, ast.Try, ast.AsyncFor, ast.AsyncWith)
    best = level
    for child in ast.iter_child_nodes(node):
        if isinstance(child, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda)):
            continue
        best = max(best, _depth(child, level + 1 if isinstance(child, blocks) else level))
    return best


class _Reviewer(ast.NodeVisitor):
    def __init__(self, returns):
        self.notes = []
        self.returns = set(returns)
        self.loop_depth = 0

    def add(self, node, level, rule, msg):
        self.notes.append({"line": getattr(node, "lineno", None), "level": level, "rule": rule, "msg": msg})

    # ---- names -------------------------------------------------------------
    def _check_shadow(self, node, name, what):
        if name in BUILTIN_NAMES:
            self.add(node, "warn", "shadow-builtin",
                     f"{what} `{name}` hides Python's built-in `{name}()`. Pick another name, "
                     f"such as `{name}_` or something more descriptive.")

    def visit_Assign(self, node):
        for t in node.targets:
            for n in ast.walk(t):
                if isinstance(n, ast.Name):
                    self._check_shadow(n, n.id, "The variable")
        self.generic_visit(node)

    def visit_For(self, node):
        it = node.iter
        if (isinstance(it, ast.Call) and isinstance(it.func, ast.Name) and it.func.id == "range"
                and len(it.args) == 1 and isinstance(it.args[0], ast.Call)
                and isinstance(it.args[0].func, ast.Name) and it.args[0].func.id == "len"):
            self.add(node, "tip", "range-len",
                     "`for i in range(len(x))` usually reads better as `for item in x`, or "
                     "`for i, item in enumerate(x)` when you need the index too.")
        if (isinstance(it, ast.Call) and isinstance(it.func, ast.Attribute) and it.func.attr == "keys"
                and not it.args):
            self.add(node, "info", "dict-keys", "Looping over a dict already gives its keys, so `.keys()` isn't needed.")
        for n in ast.walk(node.target):
            if isinstance(n, ast.Name):
                self._check_shadow(n, n.id, "The loop variable")
        self.loop_depth += 1
        self.generic_visit(node)
        self.loop_depth -= 1

    def visit_While(self, node):
        if _is_const(node.test, True) and not any(isinstance(n, (ast.Break, ast.Return, ast.Raise, ast.Yield, ast.YieldFrom)) for n in ast.walk(node)):
            self.add(node, "warn", "endless-loop", "`while True:` has no `break`, `return`, `raise` or `yield`, so it can never stop.")
        self.loop_depth += 1
        self.generic_visit(node)
        self.loop_depth -= 1

    def visit_ClassDef(self, node):
        if not CAPWORDS.match(node.name):
            self.add(node, "info", "class-name", f"Class names use CapWords: `{node.name}` → e.g. `{node.name[:1].upper() + node.name[1:]}`.")
        self.generic_visit(node)

    def visit_FunctionDef(self, node):
        if not SNAKE.match(node.name):
            self.add(node, "info", "func-name", f"Function names use snake_case: `{node.name}` → `{re.sub(r'(?<!^)(?=[A-Z])', '_', node.name).lower()}`.")
        args = node.args
        for a in args.posonlyargs + args.args + args.kwonlyargs:
            self._check_shadow(a, a.arg, "The parameter")
        for d in args.defaults + [d for d in args.kw_defaults if d is not None]:
            if isinstance(d, (ast.List, ast.Dict, ast.Set)) or (
                    isinstance(d, ast.Call) and isinstance(d.func, ast.Name) and d.func.id in {"list", "dict", "set"}):
                self.add(d, "warn", "mutable-default",
                         "A list/dict/set as a default value is created once and shared by every call. "
                         "Use `None` as the default and create a new one inside the function.")
        length = (node.end_lineno or node.lineno) - node.lineno
        if length > 40:
            self.add(node, "tip", "long-function", f"`{node.name}` is {length} lines long. Consider splitting it into smaller helper functions.")
        if length >= 6 and not ast.get_docstring(node) and not node.name.startswith("_"):
            self.add(node, "info", "docstring", f"`{node.name}` has no docstring. One line saying what it returns helps future you.")
        depth = _depth(node)
        if depth > 4:
            self.add(node, "tip", "deep-nesting", f"`{node.name}` nests {depth} levels deep. Early `return`/`continue` or a helper function can flatten it.")
        self._check_print_vs_return(node)
        self._check_unused_locals(node)
        self._check_concat_in_loop(node)
        self.generic_visit(node)

    visit_AsyncFunctionDef = visit_FunctionDef

    def _check_print_vs_return(self, node):
        if node.name not in self.returns:
            return
        own = [n for n in ast.walk(node) if not (n is not node and isinstance(n, (ast.FunctionDef, ast.Lambda)))]
        has_value_return = any(isinstance(n, ast.Return) and n.value is not None for n in own)
        has_print = any(isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == "print" for n in own)
        if has_print and not has_value_return:
            self.add(node, "warn", "print-not-return",
                     f"`{node.name}` prints its answer but the challenge wants it *returned*. "
                     "`print` shows text; `return` hands the value back to the caller.")
        elif has_print:
            self.add(node, "info", "print-in-function", f"`{node.name}` both prints and returns. Leftover debug print?")

    def _check_unused_locals(self, node):
        stored, loaded, nonlocal_names = {}, set(), set()
        for n in ast.walk(node):
            if isinstance(n, (ast.Global, ast.Nonlocal)):
                nonlocal_names.update(n.names)
            elif isinstance(n, ast.AugAssign) and isinstance(n.target, ast.Name):
                loaded.add(n.target.id)
            elif isinstance(n, ast.Name):
                if isinstance(n.ctx, ast.Store):
                    stored.setdefault(n.id, n)
                else:
                    loaded.add(n.id)
        for name, n in stored.items():
            if name not in loaded and name not in nonlocal_names and not name.startswith("_"):
                self.add(n, "tip", "unused-variable", f"`{name}` is assigned but never used. Remove it or use `_` if it's intentional.")

    def _check_concat_in_loop(self, node):
        empty_str = {t.id for n in ast.walk(node) if isinstance(n, ast.Assign) and isinstance(n.value, ast.Constant)
                     and n.value.value == "" for t in n.targets if isinstance(t, ast.Name)}
        for loop in (n for n in ast.walk(node) if isinstance(n, (ast.For, ast.While))):
            for n in ast.walk(loop):
                if isinstance(n, ast.AugAssign) and isinstance(n.op, ast.Add) and isinstance(n.target, ast.Name) and n.target.id in empty_str:
                    self.add(n, "info", "str-concat",
                             f"Building `{n.target.id}` with `+=` in a loop works, but collecting pieces in a list "
                             "and `''.join(pieces)` is the usual Python way (and faster for big strings).")
                    return

    # ---- statements ----------------------------------------------------------
    def visit_Try(self, node):
        for h in node.handlers:
            if h.type is None:
                self.add(h, "warn", "bare-except",
                         "A bare `except:` also catches typos (NameError) and Ctrl+C. Catch the specific error, e.g. `except ValueError:`.")
            if len(h.body) == 1 and isinstance(h.body[0], ast.Pass):
                self.add(h, "warn", "silent-except", "This `except` just passes, which hides errors silently. At least handle or log it.")
        self.generic_visit(node)

    visit_TryStar = visit_Try

    def visit_Global(self, node):
        self.add(node, "tip", "global", "`global` makes functions depend on hidden state. Pass values in as arguments and `return` results instead.")
        self.generic_visit(node)

    def visit_If(self, node):
        b, o = node.body, node.orelse
        if (len(b) == 1 and isinstance(b[0], ast.Return) and len(o) == 1 and isinstance(o[0], ast.Return)
                and isinstance(b[0].value, ast.Constant) and isinstance(o[0].value, ast.Constant)
                and {b[0].value.value, o[0].value.value} == {True, False}
                and all(type(x.value.value) is bool for x in (b[0], o[0]))):
            self.add(node, "tip", "return-bool", "`if cond: return True else: return False` can be just `return cond` (or `return not cond`).")
        self._check_len_test(node.test)
        self.generic_visit(node)

    def _check_len_test(self, test):
        if (isinstance(test, ast.Compare) and len(test.ops) == 1 and isinstance(test.left, ast.Call)
                and isinstance(test.left.func, ast.Name) and test.left.func.id == "len"
                and isinstance(test.comparators[0], ast.Constant) and test.comparators[0].value == 0
                and isinstance(test.ops[0], (ast.Eq, ast.Gt, ast.NotEq))):
            self.add(test, "info", "len-test", "Empty collections are falsy: `if not items:` / `if items:` reads better than comparing `len()` to 0.")

    # ---- expressions ----------------------------------------------------------
    def visit_Compare(self, node):
        for op, right in zip(node.ops, node.comparators):
            if isinstance(op, (ast.Eq, ast.NotEq)):
                if _is_const(right, None) or _is_const(node.left, None):
                    self.add(node, "tip", "none-compare", "Compare with None using `is None` / `is not None`.")
                elif _is_const(right, True) or _is_const(right, False):
                    self.add(node, "tip", "bool-compare", "No need for `== True`/`== False`: use `if x:` or `if not x:`.")
            if (isinstance(node.left, ast.Call) and isinstance(node.left.func, ast.Name) and node.left.func.id == "type"
                    and isinstance(op, (ast.Eq, ast.Is))):
                self.add(node, "tip", "type-compare", "`isinstance(x, SomeType)` is preferred over `type(x) == SomeType` (it also accepts subclasses).")
        self.generic_visit(node)


def _unused_imports(tree):
    imported = {}
    for n in ast.walk(tree):
        if isinstance(n, ast.Import):
            for a in n.names:
                imported[(a.asname or a.name).split(".")[0]] = n
        elif isinstance(n, ast.ImportFrom):
            for a in n.names:
                if a.name != "*":
                    imported[a.asname or a.name] = n
    used = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name)}
    used |= {n.value.id for n in ast.walk(tree) if isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name)}
    text_names = set()
    for n in ast.walk(tree):  # names used only inside string annotations
        if isinstance(n, ast.Constant) and isinstance(n.value, str):
            text_names.update(re.findall(r"[A-Za-z_]\w*", n.value))
    return [(name, node) for name, node in imported.items() if name not in used and name not in text_names]


def review(code, returns=()):
    try:
        tree = ast.parse(code)
    except SyntaxError as e:
        return [{"line": e.lineno, "level": "warn", "rule": "syntax", "msg": f"Syntax error: {e.msg}"}]
    r = _Reviewer(returns)
    r.visit(tree)
    for name, node in _unused_imports(tree):
        r.add(node, "tip", "unused-import", f"`{name}` is imported but never used.")
    long_lines = [i for i, line in enumerate(code.splitlines(), 1) if len(line) > 100]
    if long_lines:
        r.notes.append({"line": long_lines[0], "level": "info", "rule": "long-line",
                        "msg": f"{len(long_lines)} line(s) are over 100 characters. Splitting them keeps code readable on small screens."})
    seen, notes = set(), []
    for n in sorted(r.notes, key=lambda x: (x["line"] or 0)):
        key = (n["line"], n["rule"])
        if key not in seen:
            seen.add(key)
            notes.append(n)
    order = {"warn": 0, "tip": 1, "info": 2}
    return sorted(notes, key=lambda x: (order[x["level"]], x["line"] or 0))
