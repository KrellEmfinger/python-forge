=== b01
title: Text adventure engine
kind: build
level: 4
skills: classes, parsing, dicts, state, string formatting
returns: do
summary: A tiny parser-driven game engine: rooms, exits, items, locked doors and an inventory.

--- lesson
Game engines are a great design exercise: **data** (rooms, items) is kept apart from **logic** (commands). The engine knows nothing about any particular story, so the same code runs any map you give it.

--- task
**Part 1: `Room`**: a class (a dataclass is fine) with `name`, `description`, `exits` (dict direction → room name), `items` (list) and `locked` (dict direction → item needed). The last three default to empty.

**Part 2: `Game(rooms, start)`** takes a dict of name → Room and the start room's name, and has `inventory` (list) and `do(command) -> str`. Commands are case-insensitive and extra spaces are ignored.

| Command | Reply |
|---|---|
| `look` | `"<name>\n<description>\nExits: east, north"` (exits sorted) plus `"\nItems: key, lamp"` (sorted) if the room has items |
| `go north`, `north`, `n` (also s, e, w, u, d for up/down) | the `look` text of the new room, or `"You can't go that way."` |
| a locked exit without its item | `"The way north is locked."` |
| `take lamp` | `"Taken: lamp."` or `"There is no lamp here."` |
| `drop lamp` | `"Dropped: lamp."` or `"You don't have lamp."` |
| `inventory` or `i` | `"You carry: key, lamp."` (sorted) or `"You carry nothing."` |
| anything else | `"I don't understand 'dance'."` (lowercased, extra spaces removed) |

--- starter
from dataclasses import dataclass, field


@dataclass
class Room:
    pass


class Game:
    def __init__(self, rooms, start):
        pass

    def do(self, command):
        pass


if __name__ == "__main__":
    rooms = {
        "hall": Room("Hall", "A dusty hall.", {"north": "library"}, ["lamp"]),
        "library": Room("Library", "Shelves of old books.", {"south": "hall", "east": "vault"},
                        ["key"], locked={"east": "key"}),
        "vault": Room("Vault", "Gold everywhere!", {"west": "library"}),
    }
    game = Game(rooms, "hall")
    for cmd in ["look", "take lamp", "n", "e", "take key", "go east", "i"]:
        print(">", cmd)
        print(game.do(cmd))

--- tests
def world():
    return {
        "hall": Room("Hall", "A dusty hall.", {"north": "library", "up": "attic"}, ["lamp"]),
        "library": Room("Library", "Shelves of old books.", {"south": "hall", "east": "vault"},
                        ["key", "book"], locked={"east": "key"}),
        "vault": Room("Vault", "Gold everywhere!", {"west": "library"}),
        "attic": Room("Attic", "Cobwebs.", {"down": "hall"}),
    }

def test_room_defaults():
    """Part 1: Room defaults are separate lists/dicts"""
    a, b = Room("A", "a"), Room("B", "b")
    a.items.append("x")
    expect((b.items, b.exits, b.locked), ([], {}, {}))

def test_look():
    """Part 2: look shows exits and items"""
    g = Game(world(), "hall")
    expect(g.do("look"), "Hall\nA dusty hall.\nExits: north, up\nItems: lamp")
    expect(g.do("  LOOK "), "Hall\nA dusty hall.\nExits: north, up\nItems: lamp")

def test_move():
    """Part 2: go, bare directions and abbreviations"""
    g = Game(world(), "hall")
    expect(g.do("go north").splitlines()[0], "Library")
    expect(g.do("s").splitlines()[0], "Hall")
    expect(g.do("u"), "Attic\nCobwebs.\nExits: down")
    expect(g.do("west"), "You can't go that way.")

def test_locked():
    """Part 2: locked exits need the item"""
    g = Game(world(), "library")
    expect(g.do("east"), "The way east is locked.")
    expect(g.do("take key"), "Taken: key.")
    expect(g.do("e").splitlines()[0], "Vault")

def test_items():
    """Part 2: take, drop, inventory"""
    g = Game(world(), "hall")
    expect(g.do("i"), "You carry nothing.")
    expect(g.do("take sword"), "There is no sword here.")
    expect(g.do("take lamp"), "Taken: lamp.")
    expect(g.do("look"), "Hall\nA dusty hall.\nExits: north, up")
    g.do("n")
    g.do("take book")
    expect(g.do("inventory"), "You carry: book, lamp.")
    expect(g.do("drop lamp"), "Dropped: lamp.")
    expect(g.do("drop lamp"), "You don't have lamp.")
    expect(g.do("look").splitlines()[-1], "Items: key, lamp")

def test_unknown():
    """Part 2: unknown commands"""
    g = Game(world(), "hall")
    expect(g.do("  Dance   wildly "), "I don't understand 'dance wildly'.")

--- hints
- `field(default_factory=list)` / `field(default_factory=dict)` for the defaults.
- Normalize first: `words = command.lower().split()`, then `verb, noun = words[0], " ".join(words[1:])`.
- An `ALIASES = {"n": "north", ...}` dict plus a `DIRECTIONS` set lets `n`, `north` and `go north` share one code path.
- Keep `self.room` as the current room's name and look it up in `self.rooms` when you need it.
- A dict dispatch table, `{"look": self._look, "take": self._take, ...}`, keeps `do()` short.

--- solution
from dataclasses import dataclass, field

ALIASES = {"n": "north", "s": "south", "e": "east", "w": "west", "u": "up", "d": "down", "i": "inventory"}
DIRECTIONS = {"north", "south", "east", "west", "up", "down"}


@dataclass
class Room:
    name: str
    description: str
    exits: dict = field(default_factory=dict)
    items: list = field(default_factory=list)
    locked: dict = field(default_factory=dict)


class Game:
    def __init__(self, rooms, start):
        self.rooms = rooms
        self.room = start
        self.inventory = []

    @property
    def here(self):
        return self.rooms[self.room]

    def do(self, command):
        """Run one command and return the reply text."""
        words = [ALIASES.get(w, w) for w in command.lower().split()]
        if not words:
            return "Say something."
        verb, noun = words[0], " ".join(words[1:])
        if verb in DIRECTIONS and not noun:
            verb, noun = "go", verb
        actions = {"look": self._look, "go": self._go, "take": self._take,
                   "drop": self._drop, "inventory": self._inventory}
        if verb not in actions:
            return f"I don't understand '{' '.join(words)}'."
        return actions[verb](noun)

    def _look(self, _noun=""):
        room = self.here
        lines = [room.name, room.description, "Exits: " + ", ".join(sorted(room.exits))]
        if room.items:
            lines.append("Items: " + ", ".join(sorted(room.items)))
        return "\n".join(lines)

    def _go(self, direction):
        room = self.here
        if direction not in room.exits:
            return "You can't go that way."
        needed = room.locked.get(direction)
        if needed and needed not in self.inventory:
            return f"The way {direction} is locked."
        self.room = room.exits[direction]
        return self._look()

    def _take(self, item):
        if item not in self.here.items:
            return f"There is no {item} here."
        self.here.items.remove(item)
        self.inventory.append(item)
        return f"Taken: {item}."

    def _drop(self, item):
        if item not in self.inventory:
            return f"You don't have {item}."
        self.inventory.remove(item)
        self.here.items.append(item)
        return f"Dropped: {item}."

    def _inventory(self, _noun=""):
        if not self.inventory:
            return "You carry nothing."
        return "You carry: " + ", ".join(sorted(self.inventory)) + "."


if __name__ == "__main__":
    rooms = {
        "hall": Room("Hall", "A dusty hall.", {"north": "library"}, ["lamp"]),
        "library": Room("Library", "Shelves of old books.", {"south": "hall", "east": "vault"},
                        ["key"], locked={"east": "key"}),
        "vault": Room("Vault", "Gold everywhere!", {"west": "library"}),
    }
    game = Game(rooms, "hall")
    for cmd in ["look", "take lamp", "n", "e", "take key", "go east", "i"]:
        print(">", cmd)
        print(game.do(cmd))

--- notes
- **Normalize early, dispatch once.** Alias expansion turns `n`, `north` and `go north` into a single `("go", "north")` shape, so movement logic exists in exactly one place.
- The **dispatch table** (a dict of verb → method) replaces a long if/elif chain, and adding a verb is one line.
- `here` is a property, so "current room" is computed from `self.room` and never goes stale.
- Every handler takes `noun` even if it ignores it (`_noun`), giving them all the same signature so the table can call any of them the same way.
- Want to grow it into a real game? Load rooms from JSON, add NPCs as another dataclass, and save `room` and `inventory` with `json.dumps`.

=== b02
title: Log analyzer
kind: build
level: 4
skills: regex, datetime, Counter, deque, sliding windows
returns: parse_line, summarize, brute_force_ips
summary: Parse server logs, summarize them, and flag IPs with bursts of failed logins.

--- task
Log lines look like:

```text
2026-12-07 03:14:15 ERROR [auth] 10.0.0.5 Login failed for user=admin
```

That's a date, a time, a level (`DEBUG`, `INFO`, `WARNING`, `ERROR` or `CRITICAL`), a `[component]`, an IPv4 address, and a message.

**Part 1: `parse_line(line)`** returns a dict `{"ts": datetime, "level": str, "component": str, "ip": str, "message": str}`, or `None` for a malformed line (wrong shape, unknown level, an impossible date such as month 13, or an IP part over 255).

**Part 2: `summarize(lines)`** returns:
- `"total"`: count of well-formed lines; `"malformed"`: count of the rest (blank lines are ignored entirely)
- `"by_level"`: a dict level → count, only levels that occur, in severity order DEBUG → CRITICAL
- `"top_error_ips"`: up to 3 `(ip, count)` pairs for ERROR and CRITICAL lines, most first, ties by IP string
- `"errors_per_hour"`: a dict `"YYYY-MM-DD HH"` → count of ERROR and CRITICAL lines, in time order

**Part 3: `brute_force_ips(lines, threshold=3, window_minutes=5)`** returns a sorted list of IPs with at least `threshold` messages containing `"Login failed"` within any window of `window_minutes` (inclusive). Lines may be out of order.

--- starter
import re
from collections import Counter, defaultdict, deque
from datetime import datetime, timedelta

LEVELS = ["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"]


def parse_line(line):
    pass


def summarize(lines):
    pass


def brute_force_ips(lines, threshold=3, window_minutes=5):
    pass

--- tests
LOG = """2026-12-07 03:14:15 ERROR [auth] 10.0.0.5 Login failed for user=admin
2026-12-07 03:15:00 INFO [web] 10.0.0.9 GET /index.html 200
2026-12-07 03:16:40 ERROR [auth] 10.0.0.5 Login failed for user=root
garbage line here

2026-12-07 03:18:59 ERROR [auth] 10.0.0.5 Login failed for user=test
2026-12-07 04:02:00 CRITICAL [db] 10.0.0.7 Connection pool exhausted
2026-12-07 04:05:00 WARNING [web] 10.0.0.9 Slow response 2300ms
2026-13-07 04:06:00 ERROR [web] 10.0.0.9 Bad month
2026-12-07 04:07:00 ERROR [web] 10.0.0.300 Bad ip
2026-12-07 04:08:00 NOTICE [web] 10.0.0.9 Unknown level
2026-12-07 04:30:00 ERROR [auth] 10.0.0.8 Login failed for user=ada
2026-12-07 04:31:00 ERROR [auth] 10.0.0.8 Login failed for user=ada
2026-12-07 04:40:00 ERROR [auth] 10.0.0.8 Login failed for user=ada""".splitlines()

def test_parse_ok():
    """Part 1: parse_line() splits the fields"""
    from datetime import datetime
    got = parse_line(LOG[0])
    expect(got, {"ts": datetime(2026, 12, 7, 3, 14, 15), "level": "ERROR", "component": "auth",
                 "ip": "10.0.0.5", "message": "Login failed for user=admin"})

def test_parse_bad():
    """Part 1: malformed lines give None"""
    for i in (3, 8, 9, 10):
        expect(parse_line(LOG[i]), None, f"line {i}: {LOG[i]!r}")

def test_summary_counts():
    """Part 2: totals and levels in severity order"""
    s = summarize(LOG)
    expect((s["total"], s["malformed"]), (9, 4))
    expect(list(s["by_level"].items()), [("INFO", 1), ("WARNING", 1), ("ERROR", 6), ("CRITICAL", 1)])

def test_summary_ips_hours():
    """Part 2: top error IPs and errors per hour"""
    s = summarize(LOG)
    expect(s["top_error_ips"], [("10.0.0.5", 3), ("10.0.0.8", 3), ("10.0.0.7", 1)])
    expect(s["errors_per_hour"], {"2026-12-07 03": 3, "2026-12-07 04": 4})

def test_brute_force():
    """Part 3: bursts inside the window"""
    expect(brute_force_ips(LOG), ["10.0.0.5"])
    expect(brute_force_ips(LOG, window_minutes=10), ["10.0.0.5", "10.0.0.8"])
    expect(brute_force_ips(LOG, threshold=4, window_minutes=60), [])

def test_brute_force_unordered():
    """Part 3: works on shuffled input"""
    expect(brute_force_ips(list(reversed(LOG))), ["10.0.0.5"])

--- hints
- One regex with groups: `r"(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) (\w+) \[([^\]]+)\] (\d{1,3}(?:\.\d{1,3}){3}) (.*)"`.
- `datetime.strptime(text, "%Y-%m-%d %H:%M:%S")` raises ValueError for impossible dates. Catch it and return None.
- `all(int(part) <= 255 for part in ip.split("."))`
- Sort `Counter.items()` by `(-count, ip)` and slice `[:3]`.
- Sliding window per IP: sort that IP's timestamps, then use a `deque` and pop from the left while `ts - window[0] > limit`.

--- solution
import re
from collections import Counter, defaultdict, deque
from datetime import datetime, timedelta

LEVELS = ["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"]
SERIOUS = {"ERROR", "CRITICAL"}
LINE = re.compile(
    r"(?P<ts>\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) (?P<level>[A-Z]+) "
    r"\[(?P<component>[^\]]+)\] (?P<ip>\d{1,3}(?:\.\d{1,3}){3}) (?P<message>.*)"
)


def parse_line(line):
    """Parse one log line into a dict, or None if it's malformed."""
    m = LINE.fullmatch(line.strip())
    if not m or m["level"] not in LEVELS:
        return None
    if any(int(part) > 255 for part in m["ip"].split(".")):
        return None
    try:
        ts = datetime.strptime(m["ts"], "%Y-%m-%d %H:%M:%S")
    except ValueError:
        return None
    return {"ts": ts, "level": m["level"], "component": m["component"], "ip": m["ip"], "message": m["message"]}


def _entries(lines):
    good, bad = [], 0
    for line in lines:
        if not line.strip():
            continue
        entry = parse_line(line)
        if entry is None:
            bad += 1
        else:
            good.append(entry)
    return good, bad


def summarize(lines):
    entries, malformed = _entries(lines)
    levels = Counter(e["level"] for e in entries)
    serious = [e for e in entries if e["level"] in SERIOUS]
    ip_counts = Counter(e["ip"] for e in serious)
    hours = Counter(e["ts"].strftime("%Y-%m-%d %H") for e in serious)
    return {
        "total": len(entries),
        "malformed": malformed,
        "by_level": {level: levels[level] for level in LEVELS if levels[level]},
        "top_error_ips": sorted(ip_counts.items(), key=lambda kv: (-kv[1], kv[0]))[:3],
        "errors_per_hour": dict(sorted(hours.items())),
    }


def brute_force_ips(lines, threshold=3, window_minutes=5):
    """IPs with `threshold` failed logins inside any `window_minutes` window."""
    limit = timedelta(minutes=window_minutes)
    attempts = defaultdict(list)
    for entry in _entries(lines)[0]:
        if "Login failed" in entry["message"]:
            attempts[entry["ip"]].append(entry["ts"])
    flagged = []
    for ip, times in attempts.items():
        window = deque()
        for ts in sorted(times):
            window.append(ts)
            while ts - window[0] > limit:
                window.popleft()
            if len(window) >= threshold:
                flagged.append(ip)
                break
    return sorted(flagged)

--- notes
- **Named groups** (`(?P<level>...)`) make `m["level"]` self-documenting, so you never count parentheses to find group 3.
- Parsing once into dicts (`_entries`) and then answering every question from that clean data is the standard pipeline: **parse → validate → aggregate**.
- The deque **sliding window** is O(n) per IP: each timestamp enters and leaves the window once, and it's the same technique used for rate limiting.
- `strptime` does date validation for you, because month 13 raises. Let the library reject bad data instead of writing your own calendar rules.
- With your ops background, try pointing this at real `auth.log` or web server logs. Adjusting the regex is usually all it takes.

=== b03
title: LRU cache from scratch
kind: build
level: 4
skills: classes, dict ordering, dunder methods, decorators, callbacks
returns: get
summary: A least-recently-used cache with stats, eviction callbacks and a decorator, built without functools.

--- lesson
A **least recently used (LRU)** cache keeps the most recently touched items and evicts the stalest when it's full. Python dicts remember insertion order, so "move to the end" is just `pop` then reinsert, and the oldest item is `next(iter(d))`.

--- task
**Part 1: `LRUCache(capacity, on_evict=None)`** (`ValueError` if capacity < 1)
- `put(key, value)` inserts or updates the item and marks it most recent. When the cache is over capacity, evict the least recently used item and call `on_evict(key, value)` if given.
- `get(key, default=None)` returns the value and marks it most recent, or returns `default`.
- `len(cache)`, `key in cache` (doesn't change recency), and `cache.keys()` returns a list from least to most recent.

**Part 2: stats.** `hits`, `misses` and `evictions` counters, and `hit_rate()` returns hits / (hits + misses) rounded to 3 decimals, or 0.0 before any lookups.

**Part 3: `@lru(capacity)`** is a decorator caching a function by its positional args with an `LRUCache`, exposed as `func.cache`.

Don't use `functools.lru_cache` or `OrderedDict`. Build it on a plain dict.

--- starter
class LRUCache:
    def __init__(self, capacity, on_evict=None):
        pass


def lru(capacity):
    pass

--- tests
def test_basic():
    """Part 1: put/get and capacity"""
    c = LRUCache(2)
    c.put("a", 1)
    c.put("b", 2)
    expect(c.get("a"), 1)
    c.put("c", 3)
    expect(c.get("b"), None)
    expect(c.get("b", "gone"), "gone")
    expect(c.keys(), ["a", "c"])
    expect(len(c), 2)

def test_update_refreshes():
    """Part 1: updating a key makes it most recent"""
    c = LRUCache(2)
    c.put("a", 1); c.put("b", 2); c.put("a", 10); c.put("c", 3)
    expect(c.keys(), ["a", "c"])
    expect(c.get("a"), 10)

def test_contains_no_refresh():
    """Part 1: `in` doesn't change recency"""
    c = LRUCache(2)
    c.put("a", 1); c.put("b", 2)
    check("a" in c, "'a' should be in the cache")
    c.put("c", 3)
    check("a" not in c, "'a' was least recent and should be evicted")

def test_on_evict():
    """Part 1: eviction callback"""
    log = []
    c = LRUCache(1, on_evict=lambda k, v: log.append((k, v)))
    c.put("x", 1); c.put("y", 2); c.put("z", 3)
    expect(log, [("x", 1), ("y", 2)])
    expect_raises(ValueError, LRUCache, 0)

def test_stats():
    """Part 2: hits, misses, evictions, hit rate"""
    c = LRUCache(2)
    expect(c.hit_rate(), 0.0)
    c.put(1, "a"); c.put(2, "b")
    c.get(1); c.get(3); c.get(1)
    c.put(3, "c")
    expect((c.hits, c.misses, c.evictions), (2, 1, 1))
    expect(c.hit_rate(), 0.667)

def test_decorator():
    """Part 3: @lru caches by arguments"""
    calls = []
    @lru(2)
    def slow_square(n):
        calls.append(n)
        return n * n
    expect([slow_square(2), slow_square(2), slow_square(3), slow_square(4), slow_square(2)], [4, 4, 9, 16, 4])
    expect(calls, [2, 3, 4, 2])
    expect(slow_square.cache.hits, 1)
    expect(slow_square.__name__, "slow_square")

def test_no_shortcuts():
    """built on a plain dict"""
    check("lru_cache" not in source and "OrderedDict" not in source, "Build it without lru_cache/OrderedDict.")

--- hints
- `self._data = {}`. To refresh a key: `value = self._data.pop(key)`, then `self._data[key] = value`.
- The least recent key is `next(iter(self._data))`.
- Use a private sentinel (`_MISSING = object()`) in `get` so stored `None` values still count as hits.
- `lru(capacity)` returns a decorator, and inside it make `cache = LRUCache(capacity)`. Wrap with `functools.wraps` and set `wrapper.cache = cache`.

--- solution
import functools

_MISSING = object()


class LRUCache:
    """Least-recently-used cache built on dict insertion order."""

    def __init__(self, capacity, on_evict=None):
        if capacity < 1:
            raise ValueError("capacity must be at least 1")
        self.capacity = capacity
        self.on_evict = on_evict
        self._data = {}
        self.hits = self.misses = self.evictions = 0

    def get(self, key, default=None):
        value = self._data.pop(key, _MISSING)
        if value is _MISSING:
            self.misses += 1
            return default
        self._data[key] = value
        self.hits += 1
        return value

    def put(self, key, value):
        self._data.pop(key, None)
        self._data[key] = value
        if len(self._data) > self.capacity:
            oldest = next(iter(self._data))
            evicted = self._data.pop(oldest)
            self.evictions += 1
            if self.on_evict:
                self.on_evict(oldest, evicted)

    def keys(self):
        return list(self._data)

    def hit_rate(self):
        lookups = self.hits + self.misses
        return round(self.hits / lookups, 3) if lookups else 0.0

    def __len__(self):
        return len(self._data)

    def __contains__(self, key):
        return key in self._data


def lru(capacity):
    def decorator(func):
        cache = LRUCache(capacity)

        @functools.wraps(func)
        def wrapper(*args):
            result = cache.get(args, _MISSING)
            if result is _MISSING:
                result = func(*args)
                cache.put(args, result)
            return result
        wrapper.cache = cache
        return wrapper
    return decorator

--- notes
- `dict.pop(key, sentinel)` both tests for the key and removes it in one lookup, which is the core trick for O(1) "move to end".
- The sentinel lets the cache store `None` as a real value. With `get(key) is None`, cached `None` results would recompute forever.
- `__contains__` deliberately doesn't touch recency or stats: "is it there?" shouldn't count as using it.
- This is a classic interview question. The textbook answer is a hash map plus a doubly linked list, and Python's ordered dict is exactly that under the hood.

=== b04
title: Event bus
kind: build
level: 4
skills: callbacks, decorators, pattern matching, error isolation
returns: emit
summary: A publish/subscribe hub with decorator registration, wildcards, one-shot handlers and isolated errors.

--- lesson
An **event bus** decouples code: the sender announces "`user.created`" without knowing who listens. GUIs, game engines and LLM agent frameworks all use this pattern for plugins and hooks.

--- task
**Part 1: `EventBus`**
- `on(pattern, handler)` subscribes a handler. `on(pattern)` with no handler returns a **decorator** that subscribes the decorated function and returns it unchanged.
- `emit(event, **payload)` calls matching handlers **in subscription order** as `handler(event, **payload)` and returns the list of their return values.
- `off(pattern, handler)` unsubscribes and returns `True`, or `False` if it wasn't subscribed.

**Part 2: patterns.** Events are dot-separated, like `user.created`. In a pattern, `*` matches exactly one segment and `**` matches any number of segments (including zero). For example, `user.*` matches `user.created` but not `user.profile.updated`, and `user.**` matches both, and also `user`.

**Part 3: `once(pattern, handler)`** works like `on` (decorator form too), but the handler is removed after its first call.

**Part 4: error isolation.** If a handler raises an `Exception`, `emit` keeps calling the others, leaves that handler's result out, and appends `(event, handler.__name__, exception)` to `bus.errors`.

--- starter
class EventBus:
    def __init__(self):
        pass

--- tests
def test_on_emit():
    """Part 1: handlers run in order with the payload"""
    bus = EventBus()
    bus.on("greet", lambda event, name: f"hi {name}")
    bus.on("greet", lambda event, name: f"{event}:{name}")
    expect(bus.emit("greet", name="ada"), ["hi ada", "greet:ada"])
    expect(bus.emit("nothing"), [])

def test_decorator():
    """Part 1: on() as a decorator returns the function"""
    bus = EventBus()
    @bus.on("ping")
    def pong(event):
        return "pong"
    expect(pong("x"), "pong")
    expect(bus.emit("ping"), ["pong"])

def test_off():
    """Part 1: off() unsubscribes"""
    bus = EventBus()
    def h(event):
        return 1
    bus.on("a", h)
    expect(bus.off("a", h), True)
    expect(bus.off("a", h), False)
    expect(bus.emit("a"), [])

def test_wildcards():
    """Part 2: * is one segment, ** is any number"""
    bus = EventBus()
    bus.on("user.*", lambda e: "one:" + e)
    bus.on("user.**", lambda e: "any:" + e)
    bus.on("**.deleted", lambda e: "del:" + e)
    expect(bus.emit("user.created"), ["one:user.created", "any:user.created"])
    expect(bus.emit("user.profile.updated"), ["any:user.profile.updated"])
    expect(bus.emit("user"), ["any:user"])
    expect(bus.emit("post.comment.deleted"), ["del:post.comment.deleted"])

def test_once():
    """Part 3: once() fires a single time"""
    bus = EventBus()
    @bus.once("boot")
    def first(event):
        return "first"
    bus.on("boot", lambda e: "always")
    expect(bus.emit("boot"), ["first", "always"])
    expect(bus.emit("boot"), ["always"])

def test_errors_isolated():
    """Part 4: a failing handler doesn't stop the rest"""
    bus = EventBus()
    def broken(event):
        raise RuntimeError("boom")
    bus.on("go", broken)
    bus.on("go", lambda e: "ok")
    expect(bus.emit("go"), ["ok"])
    expect(len(bus.errors), 1)
    event, name, exc = bus.errors[0]
    expect((event, name, str(exc)), ("go", "broken", "boom"))

--- hints
- Store subscriptions as a list of `[pattern, handler, once]` entries, so order is kept across patterns.
- Match segments recursively: compare `pattern.split(".")` with `event.split(".")`. On `**`, try consuming 0, 1, 2, … event segments.
- `on(self, pattern, handler=None)`: if `handler is None`, return `lambda fn: self.on(pattern, fn) or fn`, or write a small inner `decorator`.
- Copy the subscription list before looping in `emit`, so handlers that unsubscribe (or `once`) don't break iteration.

--- solution
def _match(pattern, event):
    """Segment matching: * = exactly one segment, ** = any number (incl. zero)."""
    if not pattern:
        return not event
    head, rest = pattern[0], pattern[1:]
    if head == "**":
        return any(_match(rest, event[i:]) for i in range(len(event) + 1))
    if not event:
        return False
    return (head == "*" or head == event[0]) and _match(rest, event[1:])


class EventBus:
    def __init__(self):
        self._subs = []
        self.errors = []

    def on(self, pattern, handler=None, *, once=False):
        if handler is None:
            def decorator(fn):
                self.on(pattern, fn, once=once)
                return fn
            return decorator
        self._subs.append((pattern.split("."), handler, once))
        return handler

    def once(self, pattern, handler=None):
        return self.on(pattern, handler, once=True)

    def off(self, pattern, handler):
        segments = pattern.split(".")
        for i, (pat, h, _) in enumerate(self._subs):
            if pat == segments and h is handler:
                del self._subs[i]
                return True
        return False

    def emit(self, event, **payload):
        segments = event.split(".")
        results = []
        for sub in list(self._subs):
            pattern, handler, once = sub
            if not _match(pattern, segments):
                continue
            if once:
                self._subs.remove(sub)
            try:
                results.append(handler(event, **payload))
            except Exception as exc:  # isolate handler failures by design
                self.errors.append((event, getattr(handler, "__name__", repr(handler)), exc))
        return results

--- notes
- **Recursive matching** expresses the wildcard rules almost word for word. `**` tries every possible split, which is fine for short dotted names.
- One method serving both `bus.on("x", fn)` and `@bus.on("x")` is a common API trick: check whether the handler argument is missing and return a decorator if so.
- Iterating over `list(self._subs)` (a copy) makes it safe to remove `once` handlers, or let handlers unsubscribe themselves, while emitting.
- Catching broad `Exception` is normally a smell, but here **isolation is the feature**. The comment says so, and the error is kept, not silently dropped.
- Extension ideas: priorities, async handlers (`asyncio.gather`), or returning the subscription from `on` so it can be cancelled.

=== b05
title: Dice roller
kind: build
level: 4
skills: regex, random.Random, dataclasses, validation, math
returns: roll, stats
summary: Parse tabletop dice notation (3d6+2, 4d6kh3), roll with a seeded RNG and compute exact stats.

--- lesson
Pass a `random.Random(seed)` object into functions instead of using the global `random` module. The same seed gives the same rolls, so the code can be tested, and two games never interfere with each other's randomness.

--- task
Notation: `[count]d<sides>[kh<keep>][+/-modifier]`, where count defaults to 1 and spaces and case are ignored.
`d20`, `3d6+2`, `2d8 - 1`, `4d6kh3` (roll 4, keep the highest 3).

**Part 1: `parse(notation)`** returns `(count, sides, keep, modifier)`, with `keep` equal to count when there's no `kh`. Raise `ValueError` for bad notation, count outside 1–100, sides outside 2–1000, or keep outside 1–count.

**Part 2: `roll(notation, rng)`** returns a `Roll` dataclass with fields `notation` (as given), `rolls` (all dice in roll order), `kept` (kept dice, sorted high to low) and `total` (sum of kept + modifier). Roll each die with exactly one `rng.randint(1, sides)` call, in order.

**Part 3: `stats(notation)`** returns `{"min": .., "max": .., "mean": ..}` computed **exactly** with no rolling, and `mean` rounded to 3 decimals. With `kh`, compute the mean by enumerating every outcome (`itertools.product`). Only do this when `sides ** count <= 100_000`; otherwise raise `ValueError("too many outcomes")`.

--- starter
import itertools
import random
import re
from dataclasses import dataclass


@dataclass
class Roll:
    pass


def parse(notation):
    pass


def roll(notation, rng):
    pass


def stats(notation):
    pass


if __name__ == "__main__":
    rng = random.Random(42)
    for expr in ["d20", "3d6+2", "4d6kh3"]:
        print(roll(expr, rng), stats(expr))

--- tests
import random

def test_parse():
    """Part 1: parse() reads every part"""
    expect(parse("d20"), (1, 20, 1, 0))
    expect(parse("3d6+2"), (3, 6, 3, 2))
    expect(parse(" 2D8 - 1 "), (2, 8, 2, -1))
    expect(parse("4d6kh3"), (4, 6, 3, 0))
    expect(parse("4d6kh3+1"), (4, 6, 3, 1))

def test_parse_errors():
    """Part 1: parse() rejects bad notation"""
    for bad in ["", "d", "3d", "0d6", "101d6", "2d1", "3d6kh4", "3d6kh0", "3x6", "d6+", "d6++1"]:
        expect_raises(ValueError, parse, bad)

def test_roll_seeded():
    """Part 2: roll() uses one randint per die"""
    rng = random.Random(7)
    expected = [random.Random(7).randint(1, 6) for _ in range(1)]
    r = roll("d6", rng)
    expect(r.rolls, expected)

def test_roll_keep():
    """Part 2: kh keeps the highest"""
    rng, ref = random.Random(42), random.Random(42)
    want = [ref.randint(1, 6) for _ in range(4)]
    r = roll("4d6kh3+1", rng)
    expect(r.rolls, want)
    expect(r.kept, sorted(want, reverse=True)[:3])
    expect(r.total, sum(sorted(want, reverse=True)[:3]) + 1)
    expect(r.notation, "4d6kh3+1")

def test_stats_simple():
    """Part 3: stats() for plain dice"""
    expect(stats("3d6+2"), {"min": 5, "max": 20, "mean": 12.5})
    expect(stats("d20"), {"min": 1, "max": 20, "mean": 10.5})

def test_stats_keep():
    """Part 3: stats() enumerates kh"""
    expect(stats("4d6kh3"), {"min": 3, "max": 18, "mean": 12.245})
    expect(stats("2d20kh1"), {"min": 1, "max": 20, "mean": 13.825})

def test_stats_limit():
    """Part 3: stats() refuses huge enumerations"""
    expect_raises(ValueError, stats, "10d20kh5")

--- hints
- Remove spaces, lowercase, then `re.fullmatch(r"(\d*)d(\d+)(?:kh(\d+))?([+-]\d+)?", text)`.
- `int(count or 1)` handles the missing count, and `int(mod or 0)` turns `"-1"` into -1.
- `@dataclass class Roll: notation: str; rolls: list; kept: list; total: int`
- Plain mean: `count * (sides + 1) / 2 + modifier`. With kh, average `sum(sorted(combo)[-keep:])` over `itertools.product(range(1, sides + 1), repeat=count)`.

--- solution
import itertools
import random
import re
from dataclasses import dataclass

DICE = re.compile(r"(\d*)d(\d+)(?:kh(\d+))?([+-]\d+)?")


@dataclass
class Roll:
    notation: str
    rolls: list
    kept: list
    total: int


def parse(notation):
    """'4d6kh3+1' -> (count, sides, keep, modifier)."""
    m = DICE.fullmatch(notation.replace(" ", "").lower())
    if not m:
        raise ValueError(f"not dice notation: {notation!r}")
    count = int(m[1] or 1)
    sides = int(m[2])
    keep = int(m[3]) if m[3] else count
    modifier = int(m[4] or 0)
    if not 1 <= count <= 100:
        raise ValueError("count must be 1-100")
    if not 2 <= sides <= 1000:
        raise ValueError("sides must be 2-1000")
    if not 1 <= keep <= count:
        raise ValueError("keep must be between 1 and the dice count")
    return count, sides, keep, modifier


def roll(notation, rng):
    count, sides, keep, modifier = parse(notation)
    rolls = [rng.randint(1, sides) for _ in range(count)]
    kept = sorted(rolls, reverse=True)[:keep]
    return Roll(notation, rolls, kept, sum(kept) + modifier)


def stats(notation):
    count, sides, keep, modifier = parse(notation)
    low, high = keep + modifier, keep * sides + modifier
    if keep == count:
        mean = count * (sides + 1) / 2 + modifier
    else:
        if sides ** count > 100_000:
            raise ValueError("too many outcomes")
        outcomes = itertools.product(range(1, sides + 1), repeat=count)
        totals = [sum(sorted(combo)[-keep:]) for combo in outcomes]
        mean = sum(totals) / len(totals) + modifier
    return {"min": low, "max": high, "mean": round(mean, 3)}


if __name__ == "__main__":
    rng = random.Random(42)
    for expr in ["d20", "3d6+2", "4d6kh3"]:
        print(roll(expr, rng), stats(expr))

--- notes
- **Inject the RNG.** Because `roll` takes `rng`, the tests replay the exact same sequence with `random.Random(42)`, and a game server could give each table its own generator.
- `fullmatch` means the whole string must be notation, which is why `"3x6"` and `"d6++1"` fail without extra checks.
- `m[1]` is shorthand for `m.group(1)`, and `or 1` handles the empty-string group for a missing count.
- Exact math beats simulation whenever the space is small: 6⁴ = 1296 outcomes gives the true 4d6kh3 mean (12.245). For big spaces, switch to Monte Carlo sampling, or to dynamic programming over the distribution.
- Worldbuilding tie-in: wire `roll` into a Voidbreacher encounter table with `rng.choice` weighted by the roll.

=== b06
title: Expression calculator
kind: build
level: 5
skills: tokenizing, recursive descent parsing, precedence, custom exceptions
returns: tokenize, evaluate
summary: Tokenize and evaluate arithmetic with precedence, right-associative powers, unary minus and positioned errors.

--- lesson
Calculators, config languages and compilers all start the same way:

1. **Tokenize**: turn characters into meaningful pieces: `3 + 4*2` becomes `3`, `+`, `4`, `*`, `2`.
2. **Parse**: follow a grammar where each precedence level is one function that calls the next tighter level:

```text
expr   := term (('+' | '-') term)*
term   := unary (('*' | '/' | '%') unary)*
unary  := '-' unary | power
power  := atom ('^' unary)?        # right-associative: 2^3^2 = 2^(3^2)
atom   := NUMBER | '(' expr ')'
```

This is **recursive descent**: the call stack itself handles the nesting.

--- task
**Part 1: `CalcError(ValueError)`** carries a `.pos` attribute (0-based index into the original text, or the text length for "unexpected end").

**Part 2: `tokenize(text)`** returns a list of `(kind, value, pos)` tuples, with kind `"num"` (value is an int, or a float if it has a `.`) or `"op"` (one of `+ - * / % ^ ( )`). Spaces are skipped. Any other character raises `CalcError` at its position. A malformed number like `1.2.3` is an error at its start.

**Part 3: `evaluate(text)`** follows the grammar above:
- `/` is true division and `%` is modulo. Integer results stay ints, e.g. `2+3` → `5`.
- `-2^2` is `-4` (power binds tighter than unary minus), and `2^-1` is `0.5`.
- Errors raise `CalcError` with a sensible `pos`: unexpected token, missing `)`, empty input, trailing tokens, and division by zero (at the operator's position).
- Never use `eval()`.

--- starter
class CalcError(ValueError):
    pass


def tokenize(text):
    pass


def evaluate(text):
    pass


if __name__ == "__main__":
    for expr in ["1 + 2 * 3", "(1 + 2) * 3", "2 ^ 3 ^ 2", "-2 ^ 2", "10 / 4", "7 % 3"]:
        print(expr, "=", evaluate(expr))

--- tests
def test_tokenize():
    """Part 2: tokenize() kinds, values, positions"""
    expect(tokenize("12 + 3.5*(x"[:9]), [("num", 12, 0), ("op", "+", 3), ("num", 3.5, 5), ("op", "*", 8)])

def test_tokenize_errors():
    """Part 2: tokenize() rejects bad characters"""
    err = expect_raises(CalcError, tokenize, "1 + $")
    expect(err.pos, 4)
    err = expect_raises(CalcError, tokenize, "2 * 1.2.3")
    expect(err.pos, 4)

def test_precedence():
    """Part 3: precedence and parentheses"""
    expect(evaluate("1 + 2 * 3"), 7)
    expect(evaluate("(1 + 2) * 3"), 9)
    expect(evaluate("10 - 4 - 3"), 3)
    expect(evaluate("7 % 3 * 2"), 2)

def test_division():
    """Part 3: / is true division"""
    expect(evaluate("10 / 4"), 2.5)
    expect(evaluate("8 / 2"), 4.0)

def test_power():
    """Part 3: ^ is right-associative and beats unary minus"""
    expect(evaluate("2 ^ 3 ^ 2"), 512)
    expect(evaluate("-2 ^ 2"), -4)
    expect(evaluate("2 ^ -1"), 0.5)
    expect(evaluate("--3"), 3)

def test_errors():
    """Part 3: errors carry positions"""
    expect(expect_raises(CalcError, evaluate, "(1 + 2").pos, 6)
    expect(expect_raises(CalcError, evaluate, "1 + * 2").pos, 4)
    expect(expect_raises(CalcError, evaluate, "1 2").pos, 2)
    expect(expect_raises(CalcError, evaluate, "").pos, 0)
    expect(expect_raises(CalcError, evaluate, "4 / (2 - 2)").pos, 2)

def test_no_eval():
    """doesn't use eval()"""
    check(not calls("eval") and not calls("exec"), "Write the parser yourself, without eval/exec.")

--- hints
- Tokenizer: walk an index `i`. On a digit or `.`, take the longest run of `[0-9.]`, and if it has more than one `.`, raise at the run's start.
- Parser: keep `self.tokens` and `self.i` in a small class with `peek()` and `take()` helpers. Each grammar rule becomes a method.
- `power` parses an `atom`, and if the next token is `^`, multiplies by `self.unary()`. Calling `unary` (not `power`) makes `2^-1` work and gives right-associativity.
- "Unexpected end": when tokens run out, raise with `pos=len(text)`.

--- solution
OPS = set("+-*/%^()")


class CalcError(ValueError):
    def __init__(self, message, pos):
        super().__init__(f"{message} at position {pos}")
        self.pos = pos


def tokenize(text):
    """Split arithmetic text into (kind, value, pos) tokens."""
    tokens, i = [], 0
    while i < len(text):
        ch = text[i]
        if ch.isspace():
            i += 1
        elif ch in OPS:
            tokens.append(("op", ch, i))
            i += 1
        elif ch.isdigit() or ch == ".":
            start = i
            while i < len(text) and (text[i].isdigit() or text[i] == "."):
                i += 1
            raw = text[start:i]
            if raw.count(".") > 1 or raw == ".":
                raise CalcError(f"bad number {raw!r}", start)
            tokens.append(("num", float(raw) if "." in raw else int(raw), start))
        else:
            raise CalcError(f"unexpected character {ch!r}", i)
    return tokens


class _Parser:
    def __init__(self, text):
        self.end = len(text)
        self.tokens = tokenize(text)
        self.i = 0

    def peek(self):
        return self.tokens[self.i] if self.i < len(self.tokens) else None

    def take(self):
        token = self.peek()
        if token is None:
            raise CalcError("unexpected end", self.end)
        self.i += 1
        return token

    def at_op(self, *ops):
        token = self.peek()
        return token is not None and token[0] == "op" and token[1] in ops

    def expr(self):
        value = self.term()
        while self.at_op("+", "-"):
            _, op, _ = self.take()
            right = self.term()
            value = value + right if op == "+" else value - right
        return value

    def term(self):
        value = self.unary()
        while self.at_op("*", "/", "%"):
            _, op, pos = self.take()
            right = self.unary()
            if op != "*" and right == 0:
                raise CalcError("division by zero", pos)
            value = value * right if op == "*" else value / right if op == "/" else value % right
        return value

    def unary(self):
        if self.at_op("-"):
            self.take()
            return -self.unary()
        return self.power()

    def power(self):
        base = self.atom()
        if self.at_op("^"):
            self.take()
            return base ** self.unary()
        return base

    def atom(self):
        kind, value, pos = self.take()
        if kind == "num":
            return value
        if value == "(":
            inner = self.expr()
            if not self.at_op(")"):
                token = self.peek()
                raise CalcError("expected ')'", token[2] if token else self.end)
            self.take()
            return inner
        raise CalcError(f"unexpected {value!r}", pos)


def evaluate(text):
    """Evaluate arithmetic with + - * / % ^ and parentheses."""
    parser = _Parser(text)
    value = parser.expr()
    leftover = parser.peek()
    if leftover is not None:
        raise CalcError(f"unexpected {leftover[1]!r}", leftover[2])
    return value


if __name__ == "__main__":
    for expr in ["1 + 2 * 3", "(1 + 2) * 3", "2 ^ 3 ^ 2", "-2 ^ 2", "10 / 4", "7 % 3"]:
        print(expr, "=", evaluate(expr))

--- notes
- **One function per precedence level** is the whole trick: `expr` calls `term`, which calls `unary`, so `*` naturally binds tighter than `+`. Loops give left-associativity; the recursive call in `power` gives right-associativity.
- Carrying `pos` on every token makes errors point at the exact character. Real compilers do the same with line and column.
- `CalcError.__init__` builds the message *and* stores the position, so callers can display it however they like.
- `eval()` would "work" and also run `__import__("os").system(...)`. Never evaluate untrusted text. Parse it.
- Next steps: variables (`x = 3`), functions (`sqrt(2)`), or building an AST of nodes and evaluating it later. That last step is how interpreters are built.

=== b07
title: Agent tool router
kind: build
level: 5
skills: decorators, inspect, type hints, JSON, validation, error envelopes
returns: schema, call
summary: Register Python functions as LLM tools, generate their JSON schemas, and safely dispatch model tool calls.

--- lesson
LLM APIs let a model "call tools": you describe functions with a JSON schema, the model replies with a tool name plus JSON arguments, and your code runs the matching function and sends the result back. The router in the middle has to be **strict**, because model output is untrusted input. Never let a bad call crash your agent loop; return a structured error the model can read and correct.

`inspect.signature(fn)` lists parameters with their defaults and annotations, and `inspect.getdoc(fn)` gives the cleaned docstring.

--- task
**Part 1: `ToolRegistry.tool`** is a decorator (used as `@registry.tool`) that registers a function under its `__name__` and returns it unchanged. Registering the same name twice raises `ValueError`.

**Part 2: `schema()`** returns a list (in registration order) of:
```text
{"name": ..., "description": <first line of docstring, or "">,
 "parameters": {"type": "object", "properties": {...}, "required": [...]}}
```
Map annotations to JSON types: `str`→`"string"`, `int`→`"integer"`, `float`→`"number"`, `bool`→`"boolean"`, `list`→`"array"`, `dict`→`"object"`. A parameter without an annotation, or with any other annotation, raises `TypeError` at registration. Parameters without defaults are `"required"`, in signature order.

**Part 3: `call(tool_call)`** accepts a dict or a JSON string `{"name": ..., "arguments": {...}}`, where `arguments` may itself be a JSON string. It **never raises**. It returns `{"ok": True, "result": value}` or `{"ok": False, "error": message}`, with errors starting:
- `"invalid JSON"`, `"unknown tool 'x'"`, `"missing argument 'a'"`, `"unexpected argument 'b'"`
- `"argument 'a' should be integer"` for a type mismatch: `bool` isn't an integer or number, and an `int` *is* accepted for `"number"`
- `"ValueError: ..."` when the tool itself raises (exception type and message)

--- starter
import inspect
import json


class ToolRegistry:
    def __init__(self):
        pass

    def tool(self, fn):
        pass

    def schema(self):
        pass

    def call(self, tool_call):
        pass


registry = ToolRegistry()


@registry.tool
def add(a: int, b: int = 0) -> int:
    """Add two integers.

    Extra lines aren't part of the description."""
    return a + b


if __name__ == "__main__":
    print(json.dumps(registry.schema(), indent=2))
    print(registry.call('{"name": "add", "arguments": "{\\"a\\": 2, \\"b\\": 3}"}'))

--- tests
import json

def make():
    reg = ToolRegistry()

    @reg.tool
    def weather(city: str, units: str = "metric", days: int = 1) -> dict:
        """Get the forecast for a city."""
        if days > 7:
            raise ValueError("max 7 days")
        return {"city": city, "units": units, "days": days}

    @reg.tool
    def scale(value: float, factor: float, tags: list = None, dry_run: bool = False):
        return value * factor

    return reg

def test_register():
    """Part 1: tool() registers and returns the function"""
    reg = ToolRegistry()
    def f(x: int):
        return x
    check(reg.tool(f) is f, "tool() should return the original function")
    expect_raises(ValueError, reg.tool, f)

def test_schema():
    """Part 2: schema() describes parameters"""
    expect(make().schema()[0], {
        "name": "weather", "description": "Get the forecast for a city.",
        "parameters": {"type": "object", "properties": {
            "city": {"type": "string"}, "units": {"type": "string"}, "days": {"type": "integer"}},
            "required": ["city"]}})

def test_schema_types():
    """Part 2: number, array, boolean, no docstring"""
    s = make().schema()[1]
    expect(s["description"], "")
    expect(s["parameters"]["properties"], {"value": {"type": "number"}, "factor": {"type": "number"},
                                           "tags": {"type": "array"}, "dry_run": {"type": "boolean"}})
    expect(s["parameters"]["required"], ["value", "factor"])

def test_bad_annotations():
    """Part 2: unsupported annotations raise TypeError"""
    reg = ToolRegistry()
    def no_hint(x):
        return x
    def odd_hint(x: set):
        return x
    expect_raises(TypeError, reg.tool, no_hint)
    expect_raises(TypeError, reg.tool, odd_hint)

def test_call_ok():
    """Part 3: call() with dicts and JSON strings"""
    reg = make()
    expect(reg.call({"name": "weather", "arguments": {"city": "Reno"}}),
           {"ok": True, "result": {"city": "Reno", "units": "metric", "days": 1}})
    raw = json.dumps({"name": "scale", "arguments": json.dumps({"value": 2, "factor": 1.5})})
    expect(reg.call(raw), {"ok": True, "result": 3.0})

def _err(result, prefix):
    check(result.get("ok") is False, f"expected ok: False, got {result!r}")
    check(result.get("error", "").startswith(prefix), f"error should start with {prefix!r}, got {result.get('error')!r}")

def test_call_errors():
    """Part 3: call() returns error envelopes"""
    reg = make()
    _err(reg.call("{nope"), "invalid JSON")
    _err(reg.call({"name": "launch", "arguments": {}}), "unknown tool 'launch'")
    _err(reg.call({"name": "weather", "arguments": {}}), "missing argument 'city'")
    _err(reg.call({"name": "weather", "arguments": {"city": "Reno", "zip": 1}}), "unexpected argument 'zip'")

def test_call_types():
    """Part 3: call() checks argument types"""
    reg = make()
    _err(reg.call({"name": "weather", "arguments": {"city": 5}}), "argument 'city' should be string")
    _err(reg.call({"name": "weather", "arguments": {"city": "x", "days": True}}), "argument 'days' should be integer")
    _err(reg.call({"name": "scale", "arguments": {"value": True, "factor": 1}}), "argument 'value' should be number")

def test_call_tool_error():
    """Part 3: tool exceptions are reported, not raised"""
    _err(make().call({"name": "weather", "arguments": {"city": "x", "days": 9}}), "ValueError: max 7 days")

--- hints
- `inspect.signature(fn).parameters.items()` gives `(name, Parameter)` pairs. Use `p.annotation` and `p.default is inspect.Parameter.empty`.
- A `TYPES = {str: "string", int: "integer", ...}` dict maps annotations to schema types.
- Type check with a `CHECKS` dict of `json_type → predicate`, e.g. `"integer": lambda v: isinstance(v, int) and not isinstance(v, bool)`.
- Wrap the whole body of `call` in small helper functions that `raise _CallError(msg)`, and catch that once to build the error envelope.

--- solution
import inspect
import json

TYPES = {str: "string", int: "integer", float: "number", bool: "boolean", list: "array", dict: "object"}
CHECKS = {
    "string": lambda v: isinstance(v, str),
    "integer": lambda v: isinstance(v, int) and not isinstance(v, bool),
    "number": lambda v: isinstance(v, (int, float)) and not isinstance(v, bool),
    "boolean": lambda v: isinstance(v, bool),
    "array": lambda v: isinstance(v, list),
    "object": lambda v: isinstance(v, dict),
}


class _CallError(Exception):
    pass


def _decode(value, what):
    if isinstance(value, str):
        try:
            return json.loads(value)
        except json.JSONDecodeError as e:
            raise _CallError(f"invalid JSON in {what}: {e}") from e
    return value


class ToolRegistry:
    """Registers functions as LLM tools and dispatches tool calls safely."""

    def __init__(self):
        self._tools = {}

    def tool(self, fn):
        name = fn.__name__
        if name in self._tools:
            raise ValueError(f"tool {name!r} is already registered")
        params, required = {}, []
        for pname, p in inspect.signature(fn).parameters.items():
            if p.annotation not in TYPES:
                raise TypeError(f"{name}.{pname}: annotate with one of str, int, float, bool, list, dict")
            params[pname] = {"type": TYPES[p.annotation]}
            if p.default is inspect.Parameter.empty:
                required.append(pname)
        doc = inspect.getdoc(fn) or ""
        self._tools[name] = (fn, {
            "name": name,
            "description": doc.splitlines()[0] if doc else "",
            "parameters": {"type": "object", "properties": params, "required": required},
        })
        return fn

    def schema(self):
        return [spec for _, spec in self._tools.values()]

    def _prepare(self, tool_call):
        call = _decode(tool_call, "tool call")
        if not isinstance(call, dict) or "name" not in call:
            raise _CallError("invalid JSON: expected an object with 'name'")
        name = call["name"]
        if name not in self._tools:
            raise _CallError(f"unknown tool {name!r}")
        fn, spec = self._tools[name]
        args = _decode(call.get("arguments", {}), "arguments")
        if not isinstance(args, dict):
            raise _CallError("invalid JSON: arguments must be an object")
        props = spec["parameters"]["properties"]
        for missing in (p for p in spec["parameters"]["required"] if p not in args):
            raise _CallError(f"missing argument {missing!r}")
        for key, value in args.items():
            if key not in props:
                raise _CallError(f"unexpected argument {key!r}")
            expected = props[key]["type"]
            if not CHECKS[expected](value):
                raise _CallError(f"argument {key!r} should be {expected}, got {type(value).__name__}")
        return fn, args

    def call(self, tool_call):
        try:
            fn, args = self._prepare(tool_call)
        except _CallError as e:
            return {"ok": False, "error": str(e)}
        try:
            return {"ok": True, "result": fn(**args)}
        except Exception as e:  # tool failures go back to the model, not up the stack
            return {"ok": False, "error": f"{type(e).__name__}: {e}"}


registry = ToolRegistry()


@registry.tool
def add(a: int, b: int = 0) -> int:
    """Add two integers.

    Extra lines aren't part of the description."""
    return a + b


if __name__ == "__main__":
    print(json.dumps(registry.schema(), indent=2))
    print(registry.call('{"name": "add", "arguments": "{\\"a\\": 2, \\"b\\": 3}"}'))

--- notes
- **Validate at the boundary, then trust inside.** `_prepare` does every check, so tools receive clean, typed arguments and stay simple.
- A private `_CallError` separates "the request was bad" from "the tool failed", and both become the same `{"ok": False, "error": ...}` envelope the model can read and react to.
- The schema is built once at registration, so a bad annotation fails immediately when your program starts, not halfway through an agent run.
- `bool` is an `int` subclass, which matters a lot here: models often send `true` where a number belongs.
- This is the shape of real agent frameworks. To take it further: support `list[str]` with `typing.get_origin`, add `Literal[...]` enums, run tools with a timeout, or wire `schema()` straight into a tool-use API and feed `call()` results back as tool results. It also slots neatly into your tldw_server agent experiments.
