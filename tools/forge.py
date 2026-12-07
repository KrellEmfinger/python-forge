#!/usr/bin/env python3
"""Build and check tools for Python Forge. Standard library only.

  python3 tools/forge.py build        parse curriculum/*.md, check every challenge, write curriculum.json
  python3 tools/forge.py check        same checks, write nothing (CI runs this)
  python3 tools/forge.py list         one line per challenge
  python3 tools/forge.py vendor       copy the Python engine (Pyodide, from `npm ci`) into vendor/pyodide/
  python3 tools/forge.py app          copy the app into app-dist/ for the desktop (Tauri) build
  python3 tools/forge.py new ID       print a blank challenge to paste into a curriculum file

Checks: every solution passes all its tests, every starter fails at least one,
reference solutions get no "warn" notes from the reviewer, quiz questions marked
?! really print the answer marked correct, ids are unique.
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "py"))
import harness  # noqa: E402
import review  # noqa: E402

PHASES = [
    {"id": "warmup", "title": "Warm-up", "blurb": "A fast refresher: values, strings, loops, collections and functions."},
    {"id": "core", "title": "Core Python", "blurb": "The everyday toolkit: comprehensions, sorting, errors, files, dicts and the standard library."},
    {"id": "depth", "title": "Going deeper", "blurb": "Classes, dunder methods, generators, decorators, context managers, testing, regex and data formats."},
    {"id": "builds", "title": "Builds", "blurb": "Multi-part projects that combine everything."},
]
KINDS = {"read", "practice", "build"}
SECTIONS = {"lesson", "quiz", "task", "toolbox", "starter", "tests", "hints", "solution", "notes"}


# ---------------------------------------------------------------- markdown
def _inline(text):
    codes = []

    def stash(m):
        codes.append(f"<code>{html.escape(m.group(1))}</code>")
        return f"\x00{len(codes) - 1}\x00"

    t = re.sub(r"`([^`]+)`", stash, text)
    t = html.escape(t, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", t)
    t = re.sub(r"\[([^\]]+)\]\((https://[^)\s]+)\)", r'<a href="\2" target="_blank" rel="noopener">\1</a>', t)
    return re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], t)


def md(text):
    """Small Markdown renderer: headings, paragraphs, lists, code fences, tables, > callouts."""
    lines = text.strip("\n").splitlines()
    out, i = [], 0
    while i < len(lines):
        line = lines[i]
        if line.startswith("```"):
            lang = line[3:].strip() or "text"
            i += 1
            buf = []
            while i < len(lines) and not lines[i].startswith("```"):
                buf.append(lines[i])
                i += 1
            i += 1
            out.append(f'<pre class="code" data-lang="{html.escape(lang)}"><code>{html.escape(chr(10).join(buf))}</code></pre>')
        elif m := re.match(r"^(#{2,4})\s+(.*)", line):
            n = len(m.group(1)) + 1
            out.append(f"<h{n}>{_inline(m.group(2))}</h{n}>")
            i += 1
        elif re.match(r"^\s*[-*]\s+", line) or re.match(r"^\d+\.\s+", line):
            ordered = bool(re.match(r"^\d+\.\s+", line))
            bullet = r"^\d+\.\s+" if ordered else r"^\s*[-*]\s+"
            items = []
            while i < len(lines) and re.match(bullet, lines[i]):
                text = re.sub(bullet, "", lines[i])
                i += 1
                subs, blocks = [], []
                while i < len(lines) and lines[i].startswith("  ") and lines[i].strip():
                    cont = lines[i].strip()
                    if cont.startswith("```"):
                        indent = len(lines[i]) - len(lines[i].lstrip())
                        lang = cont[3:].strip() or "text"
                        i += 1
                        buf = []
                        while i < len(lines) and not lines[i].strip().startswith("```"):
                            buf.append(lines[i][indent:])
                            i += 1
                        blocks.append(f'<pre class="code" data-lang="{html.escape(lang)}"><code>{html.escape(chr(10).join(buf))}</code></pre>')
                    elif re.match(r"^[-*]\s+", cont):
                        subs.append(re.sub(r"^[-*]\s+", "", cont))
                    elif subs:
                        subs[-1] += " " + cont
                    else:
                        text += " " + cont
                    i += 1
                sub_html = "<ul>" + "".join(f"<li>{_inline(x)}</li>" for x in subs) + "</ul>" if subs else ""
                items.append(f"<li>{_inline(text)}{sub_html}{''.join(blocks)}</li>")
            tag = "ol" if ordered else "ul"
            out.append(f"<{tag}>" + "".join(items) + f"</{tag}>")
        elif line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                i += 1
            head, body = rows[0], [r for r in rows[1:] if not all(re.fullmatch(r":?-+:?", c) for c in r)]
            t = "<thead><tr>" + "".join(f"<th>{_inline(c)}</th>" for c in head) + "</tr></thead>"
            t += "<tbody>" + "".join("<tr>" + "".join(f"<td>{_inline(c)}</td>" for c in r) + "</tr>" for r in body) + "</tbody>"
            out.append(f'<div class="scroll"><table>{t}</table></div>')
        elif line.startswith(">"):
            buf = []
            while i < len(lines) and lines[i].startswith(">"):
                buf.append(lines[i][1:].strip())
                i += 1
            out.append(f'<aside class="callout">{_inline(" ".join(buf))}</aside>')
        elif not line.strip():
            i += 1
        else:
            buf = [line]
            i += 1
            while i < len(lines) and lines[i].strip() and not re.match(r"^(```|#{2,4}\s|\s*[-*]\s+|\d+\.\s+|\||>)", lines[i]):
                buf.append(lines[i])
                i += 1
            out.append(f"<p>{_inline(' '.join(s.strip() for s in buf))}</p>")
    return "\n".join(out)


# ---------------------------------------------------------------- parsing
def parse_quiz(text, where):
    questions = []
    for block in re.split(r"(?m)^(?=\?)", text.strip()):
        if not block.strip():
            continue
        verify = block.startswith("?!")
        body = block[2:] if verify else block[1:]
        q_lines, options, answer, why = [], [], None, []
        in_code = False
        for line in body.strip("\n").splitlines():
            if line.startswith("```"):
                in_code = not in_code
                q_lines.append(line)
            elif in_code:
                q_lines.append(line)
            elif line.startswith("- ") or line.startswith("* "):
                if line.startswith("* "):
                    answer = len(options)
                options.append(line[2:].strip())
            elif line.startswith("> "):
                why.append(line[2:])
            elif options and not why:
                options[-1] += " " + line.strip()
            else:
                q_lines.append(line)
        if answer is None or len(options) < 2:
            raise ValueError(f"{where}: quiz question needs 2+ options and one marked '* '")
        q_text = "\n".join(q_lines).strip()
        code = re.search(r"```(?:python)?\n(.*?)```", q_text + "\n", re.S)
        q = {"q": md(q_text), "options": [_inline(o) for o in options], "answer": answer, "why": md("\n".join(why))}
        if verify:
            if not code:
                raise ValueError(f"{where}: ?! question has no code block")
            res = harness.run_code(code.group(1))
            if res["error"]:
                got = res["error"]["type"]
            else:
                got = "\n".join(line.rstrip() for line in res["stdout"].rstrip().splitlines())
            want = options[answer].strip()
            if want.startswith("`") and want.endswith("`"):
                want = want[1:-1]
            want = want.replace("\\n", "\n")
            if got != want:
                raise ValueError(f"{where}: ?! question answer is {options[answer]!r} but the code prints {got!r}")
            if sum(1 for o in options if o.strip().strip("`").replace("\\n", "\n") == got) > 1:
                raise ValueError(f"{where}: two options match the real output")
        questions.append(q)
    return questions


def parse_hints(text, where):
    """Hints as groups: '### name' starts a group (usually one per function); '- ' lines are hints,
    ordered from a gentle nudge to an almost-complete step. No headings = one unnamed group."""
    groups = []
    for line in text.strip().splitlines():
        if line.startswith("### "):
            groups.append({"part": line[4:].strip(), "items": []})
        elif line.startswith("- "):
            if not groups:
                groups.append({"part": "", "items": []})
            groups[-1]["items"].append(_inline(line[2:].strip()))
        elif line.strip() and groups and groups[-1]["items"]:
            groups[-1]["items"][-1] += " " + _inline(line.strip())
    if not groups or any(not g["items"] for g in groups):
        raise ValueError(f"{where}: every hint group needs at least one '- ' hint")
    return groups


def parse_file(path):
    text = path.read_text(encoding="utf-8")
    challenges = []
    for chunk in re.split(r"(?m)^=== ", text)[1:]:
        head, *rest = re.split(r"(?m)^--- ", chunk)
        head_lines = head.strip().splitlines()
        cid = head_lines[0].strip()
        meta = {}
        for line in head_lines[1:]:
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip()] = v.strip()
        sections = {}
        for sec in rest:
            name, _, body = sec.partition("\n")
            name = name.strip()
            if name not in SECTIONS:
                raise ValueError(f"{cid}: unknown section '--- {name}'")
            sections[name] = body.strip("\n") + "\n"
        challenges.append((cid, meta, sections))
    return challenges


def build_challenge(cid, meta, s, phase, order):
    where = f"{cid}"
    kind = meta.get("kind")
    if kind not in KINDS:
        raise ValueError(f"{where}: kind must be one of {sorted(KINDS)}")
    level = int(meta.get("level", "0"))
    if not 1 <= level <= 5:
        raise ValueError(f"{where}: level must be 1-5")
    c = {
        "id": cid, "phase": phase, "order": order, "title": meta.get("title", cid), "kind": kind, "level": level,
        "skills": [x.strip() for x in meta.get("skills", "").split(",") if x.strip()],
        "returns": [x.strip() for x in meta.get("returns", "").split(",") if x.strip()],
        "summary": meta.get("summary", ""),
        "lesson": md(s["lesson"]) if "lesson" in s else "",
    }
    if not c["summary"]:
        raise ValueError(f"{where}: needs a summary line")
    if kind == "read":
        if "quiz" not in s:
            raise ValueError(f"{where}: read challenges need a quiz")
        c["quiz"] = parse_quiz(s["quiz"], where)
        if len(c["quiz"]) < 3:
            raise ValueError(f"{where}: quiz needs at least 3 questions")
        return c
    for need in ("task", "starter", "tests", "solution", "notes", "hints"):
        if need not in s:
            raise ValueError(f"{where}: missing '--- {need}'")
    c.update({
        "task": md(s["task"]), "starter": s["starter"], "tests": s["tests"], "solution": s["solution"],
        "notes": md(s["notes"]),
        "hints": parse_hints(s["hints"], where),
        "toolbox": md(s["toolbox"]) if "toolbox" in s else "",
    })
    res = harness.run_tests(c["solution"], c["tests"])
    if res["error"] or res["passed"] != res["total"] or not res["total"]:
        fails = [f"  {t['doc']}: {t['msg']}" for t in res["tests"] if not t["ok"]]
        raise ValueError(f"{where}: solution fails its tests: {res['error'] and res['error']['text']}\n" + "\n".join(fails))
    if len({t["doc"] for t in res["tests"]}) != res["total"]:
        raise ValueError(f"{where}: two tests have the same docstring")
    starter = harness.run_tests(c["starter"], c["tests"])
    if not starter["error"] and starter["passed"] == starter["total"]:
        raise ValueError(f"{where}: the starter code already passes every test")
    warns = [n for n in review.review(c["solution"], c["returns"]) if n["level"] == "warn"]
    if warns:
        raise ValueError(f"{where}: reviewer warns about the reference solution: {warns}")
    c["test_count"] = res["total"]
    return c


def load_glossary():
    """Parse curriculum/glossary.md into entries; reject duplicate names or match words."""
    path = ROOT / "curriculum" / "glossary.md"
    if not path.exists():
        return []
    entries, seen_names, seen_prose, seen_code = [], set(), {}, {}
    for chunk in re.split(r"(?m)^## ", path.read_text(encoding="utf-8"))[1:]:
        lines = chunk.strip("\n").splitlines()
        term = lines[0].strip()
        meta, body = {"cat": "", "match": "", "code": "", "eg": ""}, []
        for line in lines[1:]:
            m = re.match(r"^(cat|match|code|eg):\s*(.*)$", line)
            if m and not body:
                meta[m.group(1)] = m.group(2).strip()
            elif m and m.group(1) == "eg":
                meta["eg"] = m.group(2).strip()
            elif line.strip():
                body.append(line.strip())
        if not body:
            raise ValueError(f"glossary '{term}': needs a definition")
        if term.lower() in seen_names:
            raise ValueError(f"glossary '{term}': defined twice")
        seen_names.add(term.lower())
        prose = [w.strip() for w in meta["match"].split(",") if w.strip() and w.strip() != "-"]
        code = [w.strip() for w in meta["code"].split(",") if w.strip()]
        if not prose and not code and meta["match"] != "-":
            prose = [term]
        for w in prose:
            if w.lower() in seen_prose:
                raise ValueError(f"glossary: '{w}' matches both '{seen_prose[w.lower()]}' and '{term}'")
            seen_prose[w.lower()] = term
        for w in code:
            if w in seen_code:
                raise ValueError(f"glossary: code '{w}' matches both '{seen_code[w]}' and '{term}'")
            seen_code[w] = term
        entries.append({"t": term, "cat": meta["cat"] or "Other", "match": prose, "code": code,
                        "def": _inline(" ".join(body)), "eg": meta["eg"]})
    return entries


def load_all():
    challenges, seen = [], set()
    files = sorted((ROOT / "curriculum").glob("*.md"))
    for f in files:
        if f.name == "glossary.md":
            continue
        phase = re.sub(r"^\d+-", "", f.stem)
        if phase not in {p["id"] for p in PHASES}:
            raise ValueError(f"{f.name}: file name must be NN-<phase> with phase in {[p['id'] for p in PHASES]}")
        for cid, meta, s in parse_file(f):
            if cid in seen:
                raise ValueError(f"duplicate challenge id {cid}")
            seen.add(cid)
            challenges.append(build_challenge(cid, meta, s, phase, len(challenges) + 1))
    return challenges


def cmd_build(write=True):
    try:
        challenges = load_all()
    except ValueError as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    try:
        glossary = load_glossary()
    except ValueError as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    data = {"version": 1, "phases": PHASES, "challenges": challenges, "glossary": glossary}
    counts = {k: sum(c["kind"] == k for c in challenges) for k in sorted(KINDS)}
    if write:
        (ROOT / "curriculum.json").write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(f"wrote curriculum.json: {len(challenges)} challenges {counts}, {len(glossary)} glossary terms")
    else:
        print(f"ok: {len(challenges)} challenges {counts}, {len(glossary)} glossary terms")
    return 0


def cmd_list():
    for c in load_all():
        print(f"{c['order']:>3} {c['id']:<5} L{c['level']} {c['kind']:<8} {c['title']}  [{', '.join(c['skills'])}]")
    return 0


def cmd_app():
    """Copy the web app into app-dist/ for the desktop (Tauri) build."""
    import shutil
    out = ROOT / "app-dist"
    if out.exists():
        shutil.rmtree(out)
    out.mkdir()
    for f in ["index.html", "app.css", "app.js", "worker.js", "sw.js", "manifest.webmanifest", "curriculum.json"]:
        shutil.copy2(ROOT / f, out / f)
    for d in ["py", "icons", "vendor"]:
        if (ROOT / d).exists():
            shutil.copytree(ROOT / d, out / d, ignore=shutil.ignore_patterns("__pycache__"))
    print(f"wrote {out.relative_to(ROOT)}/")
    return 0


ENGINE_FILES = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json", "package.json"]


def cmd_vendor():
    """Copy the Pyodide runtime from node_modules into vendor/ so the app works offline."""
    import shutil
    src = ROOT / "node_modules" / "pyodide"
    if not src.exists():
        print("node_modules/pyodide is missing: run `npm ci` first", file=sys.stderr)
        return 1
    out = ROOT / "vendor" / "pyodide"
    out.mkdir(parents=True, exist_ok=True)
    for f in ENGINE_FILES:
        shutil.copy2(src / f, out / f)
    version = json.loads((src / "package.json").read_text())["version"]
    print(f"copied Pyodide {version} into vendor/pyodide/")
    return 0


TEMPLATE = """=== {id}
title:
kind: practice
level: 2
skills:
returns:
summary:

--- lesson

--- task

--- starter

--- tests
def test_example():
    \"\"\"What this test checks\"\"\"
    expect(1, 1)

--- hints
-

--- solution

--- notes
"""

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "build":
        sys.exit(cmd_build(True))
    if cmd == "check":
        sys.exit(cmd_build(False))
    if cmd == "list":
        sys.exit(cmd_list())
    if cmd == "app":
        sys.exit(cmd_app())
    if cmd == "vendor":
        sys.exit(cmd_vendor())
    if cmd == "new" and len(sys.argv) > 2:
        print(TEMPLATE.format(id=sys.argv[2]))
        sys.exit(0)
    print(__doc__)
    sys.exit(2)
