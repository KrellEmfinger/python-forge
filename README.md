# Python Forge

A daily Python challenge that runs real Python inside the app, on your computer or your phone, online or offline.

Each day Python Forge gives you one challenge from a 53-step path. Early on it's mostly **reading** (a short lesson plus a quiz). Later it's **practice** (write functions until the tests pass) and **builds** (multi-part projects). There's no time limit. A timer quietly records how long each attempt takes, and finished challenges come back as **timed repeats** so you can see yourself get faster.

- **Real Python 3.14 in the app**, using [Pyodide](https://pyodide.org) (CPython compiled to WebAssembly). Nothing to install, and nothing is sent to a server.
- **Automatic tests** for every practice and build challenge, with readable failure messages.
- **Free code review** three ways: a built-in offline reviewer, a one-click *Copy for Claude review* prompt you paste into your Claude chat (no API key needed), and optional review by a local model (Ollama or LM Studio).
- **Daily streaks, repeats and progress**: a 12-week activity grid, per-skill progress, and first-try-vs-latest timing.
- **Reminders**: a daily calendar event (`.ics`), plus in-app banners, notifications and an app-icon badge.
- **Built-in glossary** of about 200 Python terms. Jargon in lessons, tasks, quizzes and hints (like *tuple*, `snake_case` or `ValueError`) has a dotted underline: hover over it, tap it or focus it with Tab for a plain-English definition and a tiny example. The **Glossary** tab lists every term with search.
- **7 themes** (Settings → Look): Daylight, Paper, Midnight (neutral greys), Crimson (black and red), Violet, Forest and High contrast (burnt orange on black), each with matching code colors. Or choose *Match my device* to follow your system's light/dark setting.
- Installable on **Windows, Mac, Linux, iPhone, iPad and Android**. Works offline after the first visit.

## Skill levels

Every challenge has a level from 1 to 5. The level is about **how much you have to put together yourself**, not how long it takes.

| Level | Name | What it asks of you | Example |
|---|---|---|---|
| 1 | **Recall** | Use one basic thing correctly: a variable, an f-string, simple math, one string method. | Format a name and age into a sentence |
| 2 | **Combine** | Put a few basics together in a small function: a loop with a condition, a dict with a loop. | FizzBuzz, counting words into a dict |
| 3 | **Apply** | Choose the right standard tool and handle edge cases: comprehensions, `sorted(key=...)`, exceptions, files, `collections`. | Parse config lines and raise a clear error on a bad line |
| 4 | **Design** | Shape the code yourself: classes, generators, decorators, several parts that have to fit together. | A bank account class; a task tracker with save/load |
| 5 | **Engineer** | A small system built from a spec: you decide the structure, handle errors and make the parts work together. | An expression calculator; an LLM-agent tool router |

The app shows the same legend on the **Path** and **Progress** screens.

### Challenge types

| Type | What you do | Done when |
|---|---|---|
| **Read** | A short lesson with runnable examples (**Try it**), then a quiz. Most questions ask "what does this print?" | Every question is answered correctly |
| **Practice** | Write one to five functions in the editor. | All tests pass |
| **Build** | A multi-part spec (Part 1, Part 2, …) that becomes a small module. | All tests pass |

### The path

| Stage | Challenges | Levels | Covers |
|---|---|---|---|
| Warm-up | 11 | 1–2 | values and types, f-strings, strings and slicing, conditions and loops, loop patterns (best-so-far, counting runs, find-first, two pointers), lists/tuples/dicts/sets, functions, a Gradebook build |
| Core Python | 20 | 2–3 | comprehensions, loops ⇄ one-liners, nested loops and grids, tracing recursion, recursion warm-ups, recursion on nested data, sorting with keys, exceptions, enumerate/zip/any/all, format specs, recursion, files with pathlib, `collections`, modules, dates, an Inventory build and a Cipher kit (including Russian Cyrillic transliteration) |
| Going deeper | 15 | 3–4 | classes, inheritance, dunder methods, dataclasses, iterators and generators, closures and decorators, context managers, type hints and testing (including writing tests that catch bugs), regex, JSON/CSV, a Task tracker build |
| Builds | 7 | 4–5 | text adventure engine, log analyzer with brute-force detection, LRU cache, event bus, dice roller, expression calculator, LLM-agent tool router |

## How a day works

1. **Today** shows the next unfinished challenge. It's pinned for the day, so it doesn't change after you finish it. Press **Start**.
2. Read the lesson and the task. On a phone, switch between **Learn** and **Code** at the top.
3. **Run ▶** (<kbd>Ctrl</kbd>+<kbd>Enter</kbd>) runs your file as a program and shows what it prints. **Try a call** runs one of your functions, e.g. `initials("grace hopper")`, and shows what it *returns*: the quickest way to see your function work. **Check ✓** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Enter</kbd>) runs the tests. **Review** runs the offline reviewer.
   - Every Python example in lessons and Toolboxes has **Try it**, which turns it into a small editor so you can change the code and re-run it.
4. **Hints** reveal one at a time. The reference solution unlocks when you pass (you can peek earlier; the attempt is marked).
5. When every test passes, you get your time, the reference solution with notes on *why it's written that way*, and the review buttons. Keep going with the next challenge if you like.
6. A practice or build challenge comes back under **Due for a repeat** after 3 days, then 7, 21, 60 and 120. Repeats start from a fresh editor and are timed, and **Progress** shows first try, best and latest.

The timer only counts while the challenge is open and visible. It pauses on its own when you switch away or stay idle (10 minutes by default, adjustable in Settings), and you can pause it by tapping it.

Finishing at least one challenge (new or repeat) a day keeps your streak alive.

### Editor keys

| Key | Does |
|---|---|
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | indent / dedent (works on selected lines) |
| <kbd>Enter</kbd> | new line with smart indentation (adds a level after `:`) |
| <kbd>Ctrl</kbd>+<kbd>/</kbd> | comment / uncomment lines |
| <kbd>Esc</kbd> | leave the editor (so <kbd>Tab</kbd> moves focus again) |

On touch screens a row of code keys (`⇥ : ( ) [ ] { } " ' = _ #` …) sits under the editor.

## Code review without paying for an API key

| Option | Cost | How |
|---|---|---|
| **Built-in reviewer** | Free, offline | Runs automatically when you pass, or press **Review** any time. It flags mutable default arguments, bare `except:`, `range(len(...))`, shadowed built-ins, `== None`, deep nesting, printing where a return is expected, unused variables and imports, and more. |
| **Copy for Claude review** | Covered by your Claude plan | Copies a complete review prompt (task, your code, test results, reviewer notes). Paste it into a new chat at [claude.ai](https://claude.ai/new). |
| **Local model** | Free, runs on your computer | Settings → *Local model review*. Point it at an OpenAI-compatible server such as [Ollama](https://ollama.com) (`http://localhost:11434/v1`) or [LM Studio](https://lmstudio.ai) (`http://localhost:1234/v1`) and pick a model such as `qwen2.5-coder:7b`. For Ollama, set `OLLAMA_ORIGINS` to the app's address (or `*`) and restart it. |

## Install it

| Where | How |
|---|---|
| **Any computer (Chrome/Edge)** | Open the site and press **Install app** at the top (or the install icon in the address bar). |
| **iPhone / iPad** | Open the site in Safari → Share → **Add to Home Screen**. |
| **Android** | Open the site in Chrome → menu → **Install app**. |
| **Desktop installer** | Download from [Releases](../../releases): `.msi`/`-setup.exe` (Windows), `aarch64.dmg` (Apple silicon) or `x64.dmg` (Intel Mac), `.AppImage`/`.deb`/`.rpm` (Linux). |
| **Website** | `https://krellemfinger.github.io/python-forge/` (once Pages is on, see below) |

The first launch downloads the Python engine (about 13 MB). After that everything works offline.

The installers aren't code-signed yet. Windows may say "Windows protected your PC": choose **More info → Run anyway**. macOS may refuse to open it: go to **System Settings → Privacy & Security → Open Anyway**. If macOS says the app is "damaged", run `xattr -dr com.apple.quarantine "/Applications/Python Forge.app"` once.

### Reminders

Turn on **Settings → Daily reminder** and pick a time. From that time until you finish a challenge that day:

| Where | What happens |
|---|---|
| **Any browser or installed app** | A banner at the top of the app, and (with **Turn on notifications**) a pop-up notification. |
| **Website on a PC** | The tab or app window title blinks "⚠ Today's challenge" while you're in another window, so it catches your eye in the taskbar. The installed app's icon also gets a badge (Chrome/Edge). |
| **Desktop app (installer)** | The taskbar button flashes until you switch to it, and you get a native Windows/Mac/Linux notification. The app needs to be open, but minimized is fine. |
| **Android (installed from Chrome)** | Background check-ins: Android wakes the app now and then (about once or twice a day, Android decides exactly when) and notifies you only if today's challenge isn't done, even with the app closed. Needs the app installed and notifications on, and Chrome only enables it after you've used the app a bit. Settings shows whether it's active. |
| **iPhone / iPad** | Notifications and badges work after **Add to Home Screen**, while the app is open or recently used. |

- **Settings → Add daily reminder to my calendar** downloads an `.ics` file with a repeating daily event (with an alert) that links back to the app. It's the one reminder that fires at an exact time on every device, even when Python Forge is closed.

### Your progress

Progress, timings and code are saved **on each device** (browser storage, or the desktop app's own storage). To move between your PC and phone, use **Settings → Your data → Export progress** on one and **Import progress** on the other. You can also copy and paste it as text.

## Set up (for you, the repo owner)

### Turn on the website (GitHub Pages)

1. In this repo go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
2. Push to `main`, or run **Check and deploy** from the **Actions** tab.
3. The site appears at `https://krellemfinger.github.io/python-forge/` within a couple of minutes.

### Build the desktop installers

Push a version tag, or run **Desktop installers** from the Actions tab:

```bash
git tag v1.0.0
git push origin v1.0.0
```

That builds every installer and attaches it to a **draft** release. Open **Releases**, check it, and press **Publish**.

### Run it locally

```bash
npm ci                              # installs the Pyodide engine and the Tauri CLI
python3 tools/forge.py vendor       # copies Python into vendor/ for offline use (optional: falls back to the CDN)
python3 -m http.server 8000         # then open http://localhost:8000
```

Opening `index.html` straight from disk won't work, because browsers block workers and `fetch` on `file://` pages.

Desktop app in development mode (needs [Rust](https://rustup.rs) and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/)):

```bash
python3 tools/forge.py vendor && python3 tools/forge.py app && npx tauri dev
```

## Adding or changing challenges

Challenges live in `curriculum/*.md`, one file per stage (`01-warmup.md`, `02-core.md`, `03-depth.md`, `04-builds.md`). Each challenge is a block like this:

````text
=== c99
title: My new challenge
kind: practice            # read | practice | build
level: 3                  # 1-5, see "Skill levels"
skills: dicts, sorting
returns: top_words        # functions that must return (the reviewer flags print-instead-of-return)
summary: One line shown on the Today card.

--- lesson
Markdown. ```python blocks get a Try it button.

--- task
What to build (Markdown).

--- starter
def top_words(text, n):
    pass

--- tests
def test_basic():
    """What the learner sees for this test"""
    expect(top_words("a b a", 1), [("a", 2)])

--- hints
- One hint per line, revealed one at a time.

--- solution
(reference solution)

--- notes
Why the solution is written that way (Markdown).
````

Read challenges use `--- lesson` and `--- quiz` instead:

````text
--- quiz
?! What does this print?
```python
print(7 // 2)
```
- 3.5
* 3
> Explanation shown after answering.
````

Mark the right option with `* `. A question starting with `?!` is **verified**: the build runs its code and fails if the marked answer isn't what it really prints.

Tests are plain Python functions named `test_*`. Besides the learner's own names, they can use `expect`, `expect_close`, `expect_raises`, `check`, `output_of(fn, *args, inputs=[...])`, `run_main(inputs=[...])`, `source`, `tree`, `uses(...)` and `calls(name)`. See `py/harness.py`.

### Glossary terms

The glossary lives in `curriculum/glossary.md`:

```text
## tuple
cat: Collections
match: tuple, tuples
code: tuple
An ordered group of values that can't be changed after it's made.
eg: point = (3, 4)
```

`match` lists the words to underline in normal text (any case, whole words), `code` lists names to underline inside `inline code` (exact case), and `match: -` keeps a term on the Glossary page without underlining it. In each lesson, task, quiz question, hint list and notes section, only the first use of a term is underlined, so the text stays readable. The build rejects a word claimed by two terms.

Then run:

```bash
python3 tools/forge.py build        # checks everything and writes curriculum.json
node tools/check-pyodide.mjs        # runs every solution again inside Pyodide, exactly like the app
```

`build` refuses to write anything if a solution fails its tests, a starter already passes, the reviewer warns about a reference solution, or a `?!` answer is wrong. CI runs the same checks on every push.

## How it's built

| File | Role |
|---|---|
| `index.html`, `app.css`, `app.js` | The whole app: no framework, no build step |
| `worker.js` | Runs Pyodide in a Web Worker. A stuck program (like an infinite loop) is stopped after 10 seconds (20 for tests) by restarting the worker |
| `py/harness.py` | Runs your code and the tests, captures output, feeds `input()`, and points errors at your line |
| `py/review.py` | The offline reviewer (AST-based) |
| `sw.js`, `manifest.webmanifest` | Offline cache and install support |
| `curriculum/*.md` → `curriculum.json` | The challenges and the file the app reads, built by `tools/forge.py` |
| `src-tauri/` | Desktop app wrapper ([Tauri 2](https://v2.tauri.app)) |
| `.github/workflows/` | `pages.yml` checks and deploys the site, and `release.yml` builds the installers |

## License

MIT. See [LICENSE](LICENSE).
