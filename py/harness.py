"""Runs your code and a challenge's tests.

The app loads this file into Pyodide (Python compiled to WebAssembly), and
tools/forge.py loads it into normal CPython to check every reference solution,
so both run exactly the same code.

Tests are ordinary Python: functions named test_* whose docstring is the line
the app shows. They can use your code's names directly plus these helpers:

    expect(actual, expected, what="")        equality check with a readable message
    expect_close(actual, expected, what="")  float check (to 1e-6)
    expect_raises(ExcType, fn, *args, **kw)  fn(*args) must raise ExcType; returns the exception
    output_of(fn, *args, inputs=(), **kw)    call fn and return what it printed
    run_main(inputs=())                      run your whole file as a program, return what it printed
    source                                   your code as a string
    tree                                     your code parsed with ast
    uses(*node_names)                        True if your code contains any of those ast node types
    calls(name)                              True if your code calls a function/method with that name
"""
import ast
import contextlib
import io
import sys
import traceback

FILENAME = "<your code>"
MAX_OUT = 20000


class _Inputs:
    """Stands in for input(): hands out prepared lines and echoes them like a terminal."""

    def __init__(self, lines=()):
        self.lines = [str(x) for x in lines]

    def __call__(self, prompt=""):
        sys.stdout.write(str(prompt))
        if not self.lines:
            raise EOFError("input() was called but there's no more input. "
                           "Type the lines your program should read into the Input box.")
        line = self.lines.pop(0)
        sys.stdout.write(line + "\n")
        return line


def _clip(text):
    return text if len(text) <= MAX_OUT else text[:MAX_OUT] + "\n… (output cut off)"


def _describe_error(e):
    """Turn an exception into {type, message, line, text} pointing at the learner's line."""
    line = None
    if isinstance(e, SyntaxError) and e.filename == FILENAME:
        line = e.lineno
    else:
        for frame in traceback.extract_tb(e.__traceback__):
            if frame.filename == FILENAME:
                line = frame.lineno
    text = "".join(traceback.format_exception_only(type(e), e)).strip()
    if isinstance(e, SyntaxError):
        text = f"{type(e).__name__}: {e.msg}"
    return {"type": type(e).__name__, "message": str(e), "line": line, "text": text}


def _compile(code):
    return compile(code, FILENAME, "exec")


def _fresh_ns(name, inputs=()):
    return {"__name__": name, "__builtins__": __builtins__, "input": _Inputs(inputs)}


def run_code(code, stdin=""):
    """Run code as a program (the Run button). Returns {stdout, error}."""
    lines = stdin.splitlines() if isinstance(stdin, str) else list(stdin)
    out = io.StringIO()
    error = None
    try:
        compiled = _compile(code)
        with contextlib.redirect_stdout(out):
            exec(compiled, _fresh_ns("__main__", lines))
    except BaseException as e:  # noqa: BLE001 - report everything, including SystemExit
        if isinstance(e, SystemExit) and e.code in (None, 0):
            pass
        else:
            error = _describe_error(e)
    return {"stdout": _clip(out.getvalue()), "error": error}


class _Check(AssertionError):
    pass


def _repr(v):
    r = repr(v)
    return r if len(r) <= 400 else r[:400] + "…"


def expect(actual, expected, what=""):
    if actual != expected or type(actual) is not type(expected) and not (
            isinstance(actual, (int, float)) and isinstance(expected, (int, float))
            and not isinstance(actual, bool) and not isinstance(expected, bool)):
        head = f"{what}\n" if what else ""
        raise _Check(f"{head}expected: {_repr(expected)}\ngot:      {_repr(actual)}")


def expect_close(actual, expected, what="", tol=1e-6):
    ok = isinstance(actual, (int, float)) and not isinstance(actual, bool) and abs(actual - expected) <= tol
    if not ok:
        head = f"{what}\n" if what else ""
        raise _Check(f"{head}expected about: {expected!r}\ngot:            {_repr(actual)}")


def expect_raises(exc_type, fn, *args, **kwargs):
    label = getattr(fn, "__name__", "the call")
    try:
        fn(*args, **kwargs)
    except exc_type as e:
        return e
    except Exception as e:  # noqa: BLE001
        raise _Check(f"{label}(...) should raise {exc_type.__name__}, but raised "
                     f"{type(e).__name__}: {e}") from None
    raise _Check(f"{label}(...) should raise {exc_type.__name__}, but nothing was raised")


def check(condition, message):
    if not condition:
        raise _Check(message)


def run_tests(code, tests):
    """Run the challenge tests against code. Returns a result dict for the app."""
    result = {"error": None, "stdout": "", "tests": [], "passed": 0, "total": 0}
    try:
        compiled = _compile(code)
    except SyntaxError as e:
        result["error"] = _describe_error(e)
        return result
    try:
        tree = ast.parse(code)
    except SyntaxError:
        tree = ast.Module(body=[], type_ignores=[])

    # Load once to report top-level problems and printed output.
    out = io.StringIO()
    try:
        with contextlib.redirect_stdout(out):
            exec(compiled, _fresh_ns("__forge__"))
    except BaseException as e:  # noqa: BLE001
        result["error"] = _describe_error(e)
        result["error"]["text"] = "Your code stopped before the tests could run: " + result["error"]["text"]
        result["stdout"] = _clip(out.getvalue())
        return result
    result["stdout"] = _clip(out.getvalue())

    node_names = {type(n).__name__ for n in ast.walk(tree)}
    called = set()
    for n in ast.walk(tree):
        if isinstance(n, ast.Call):
            f = n.func
            called.add(f.id if isinstance(f, ast.Name) else f.attr if isinstance(f, ast.Attribute) else "")

    def collect():
        tns = {"__name__": "__tests__", "__builtins__": __builtins__}
        exec(compile(tests, "<tests>", "exec"), tns)
        return [(k, v) for k, v in tns.items() if k.startswith("test_") and callable(v)]

    try:
        names = [k for k, _ in collect()]
    except BaseException as e:  # noqa: BLE001
        result["error"] = {"type": type(e).__name__, "message": str(e), "line": None,
                           "text": f"The challenge's tests failed to load ({type(e).__name__}: {e})."}
        return result

    for name in names:
        ns = _fresh_ns("__forge__")
        sink = io.StringIO()
        with contextlib.redirect_stdout(sink):
            try:
                exec(compiled, ns)
            except BaseException:  # noqa: BLE001 - already reported above
                pass

        def output_of(fn, *args, inputs=(), **kwargs):
            g = getattr(fn, "__globals__", ns)
            g["input"] = _Inputs(inputs)
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                fn(*args, **kwargs)
            return buf.getvalue()

        def run_main(inputs=()):
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                exec(compiled, _fresh_ns("__main__", inputs))
            return buf.getvalue()

        tns = dict(ns)
        tns.update({
            "__name__": "__tests__", "expect": expect, "expect_close": expect_close,
            "expect_raises": expect_raises, "check": check, "output_of": output_of,
            "run_main": run_main, "source": code, "tree": tree,
            "uses": lambda *k: any(x in node_names for x in k),
            "calls": lambda name: name in called,
        })
        entry = {"name": name, "doc": "", "ok": False, "msg": ""}
        try:
            exec(compile(tests, "<tests>", "exec"), tns)
            fn = tns[name]
            entry["doc"] = (fn.__doc__ or name[5:].replace("_", " ")).strip()
            with contextlib.redirect_stdout(io.StringIO()):
                fn()
            entry["ok"] = True
        except _Check as e:
            entry["msg"] = str(e)
        except AssertionError as e:
            entry["msg"] = str(e) or "A check in this test failed."
        except NameError as e:
            missing = getattr(e, "name", None) or str(e)
            entry["msg"] = f"`{missing}` isn't defined. Check the name and spelling the challenge asks for."
        except RecursionError:
            entry["msg"] = "RecursionError: your function keeps calling itself. Is the base case reached?"
        except BaseException as e:  # noqa: BLE001
            info = _describe_error(e)
            where = f" (line {info['line']} of your code)" if info["line"] else ""
            entry["msg"] = f"{info['text']}{where}"
        result["tests"].append(entry)

    result["total"] = len(result["tests"])
    result["passed"] = sum(t["ok"] for t in result["tests"])
    return result


def run_call(code, expr, stdin=""):
    """Load the learner's code (without running its __main__ demo), then evaluate one
    expression typed into the "Try a call" box. Returns {stdout, error, value}."""
    lines = stdin.splitlines() if isinstance(stdin, str) else list(stdin)
    out = io.StringIO()
    result = {"stdout": "", "error": None, "value": None}
    try:
        compiled = _compile(code)
    except SyntaxError as e:
        result["error"] = _describe_error(e)
        return result
    ns = _fresh_ns("__forge__", lines)
    try:
        with contextlib.redirect_stdout(out):
            exec(compiled, ns)
    except BaseException as e:  # noqa: BLE001
        result["error"] = _describe_error(e)
        result["error"]["text"] = "Your code stopped before the call could run: " + result["error"]["text"]
        result["stdout"] = _clip(out.getvalue())
        return result
    out = io.StringIO()
    try:
        try:
            compiled_expr = compile(expr, "<call>", "eval")
            is_expr = True
        except SyntaxError:
            compiled_expr = compile(expr, "<call>", "exec")
            is_expr = False
        with contextlib.redirect_stdout(out):
            value = eval(compiled_expr, ns) if is_expr else exec(compiled_expr, ns)
        if is_expr:
            result["value"] = _repr(value)
    except BaseException as e:  # noqa: BLE001
        result["error"] = _describe_error(e)
    result["stdout"] = _clip(out.getvalue())
    return result


def run_quiz_snippet(code):
    """Run a short snippet and return its printed output (used by 'Try it' in lessons)."""
    return run_code(code)
