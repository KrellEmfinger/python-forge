// Runs every reference solution through the real in-app engine (Pyodide) to prove
// the app and CPython agree. Usage: node tools/check-pyodide.mjs  (needs `npm i pyodide`)
import { readFileSync } from "node:fs";
import { loadPyodide } from "pyodide";

const root = new URL("..", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const py = await loadPyodide();
py.FS.mkdirTree("/forge");
py.FS.writeFile("/forge/harness.py", read("py/harness.py"));
py.FS.writeFile("/forge/review.py", read("py/review.py"));
py.runPython("import sys; sys.path.insert(0, '/forge'); import harness, review, json");
const { challenges } = JSON.parse(read("curriculum.json"));
let failed = 0;
for (const c of challenges.filter((c) => c.kind !== "read")) {
  py.globals.set("CODE", c.solution);
  py.globals.set("TESTS", c.tests);
  const res = JSON.parse(py.runPython("json.dumps(harness.run_tests(CODE, TESTS))"));
  const ok = !res.error && res.passed === res.total;
  if (!ok) { failed++; console.log("FAIL", c.id, res.error?.text || res.tests.filter((t) => !t.ok).map((t) => t.doc + ": " + t.msg).join("; ")); }
}
console.log(failed ? `${failed} failed` : `all ${challenges.filter((c) => c.kind !== "read").length} solutions pass in Pyodide ${py.version}`);
process.exit(failed ? 1 : 0);
