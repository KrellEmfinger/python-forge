/* Python Forge: runs Python (Pyodide) off the main thread.
 * Messages in:  {id, op: "run" | "test" | "review", code, tests?, stdin?, returns?}
 * Messages out: {type: "status", text} while loading, then {id, ok, result | error}.
 * The page kills and recreates this worker if a run takes too long (infinite loops). */
const PYODIDE_VERSION = "314.0.8";
const LOCAL = new URL("vendor/pyodide/", self.location.href).href;
const CDN = `https://cdn.jsdelivr.net/npm/pyodide@${PYODIDE_VERSION}/`;

async function boot() {
  self.postMessage({ type: "status", text: "Loading Python…" });
  let mod, indexURL;
  try {
    mod = await import(LOCAL + "pyodide.mjs");
    indexURL = LOCAL;
  } catch (e) {
    mod = await import(CDN + "pyodide.mjs");
    indexURL = CDN;
  }
  const py = await mod.loadPyodide({ indexURL });
  const files = await Promise.all(["harness.py", "review.py"].map(async (f) => {
    const res = await fetch(new URL("py/" + f, self.location.href));
    if (!res.ok) throw new Error(`couldn't load py/${f}`);
    return [f, await res.text()];
  }));
  py.FS.mkdirTree("/forge");
  for (const [name, text] of files) py.FS.writeFile("/forge/" + name, text);
  py.FS.mkdirTree("/home/pyodide/work");
  py.runPython(`
import sys, os, json
sys.path.insert(0, "/forge")
os.chdir("/home/pyodide/work")
import harness, review
`);
  self.postMessage({ type: "status", text: "" });
  self.postMessage({ type: "ready", version: py.version });
  return py;
}

const ready = boot().catch((e) => {
  self.postMessage({ type: "fatal", text: String(e && e.message || e) });
  throw e;
});

self.onmessage = async ({ data }) => {
  const { id, op } = data;
  try {
    const py = await ready;
    py.globals.set("ARGS", py.toPy({ code: data.code || "", tests: data.tests || "", stdin: data.stdin || "", returns: data.returns || [], expr: data.expr || "" }));
    let src;
    if (op === "run") src = "json.dumps(harness.run_code(ARGS['code'], ARGS['stdin']))";
    else if (op === "test") src = "json.dumps(harness.run_tests(ARGS['code'], ARGS['tests']))";
    else if (op === "review") src = "json.dumps(review.review(ARGS['code'], ARGS['returns']))";
    else if (op === "call") src = "json.dumps(harness.run_call(ARGS['code'], ARGS['expr'], ARGS['stdin']))";
    else throw new Error("unknown op " + op);
    const result = JSON.parse(py.runPython(src));
    self.postMessage({ id, ok: true, result });
  } catch (e) {
    self.postMessage({ id, ok: false, error: String(e && e.message || e) });
  }
};
