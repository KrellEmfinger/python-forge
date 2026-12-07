=== c01
title: Comprehensions
kind: read
level: 2
skills: list comprehensions, dict/set comprehensions, generator expressions
summary: Build lists, dicts and sets in one readable expression, and know when a plain loop is better.

--- lesson
## The shape

```python
squares = [n * n for n in range(5)]              # [0, 1, 4, 9, 16]
evens   = [n for n in range(10) if n % 2 == 0]   # filter
labels  = ["even" if n % 2 == 0 else "odd" for n in range(3)]  # transform with a choice
```

Read it as "**give me** `n * n` **for each** `n` in ... **if** ...". The `if` at the end *filters*. The `x if c else y` at the front *chooses a value*.

## Dict and set comprehensions

```python
lengths = {word: len(word) for word in ["hi", "there"]}   # {'hi': 2, 'there': 5}
initials = {name[0] for name in ["ada", "alan", "bob"]}  # {'a', 'b'}
swapped = {v: k for k, v in lengths.items()}
```

## Nested loops

The `for` clauses read in the same order as nested loops:

```python
pairs = [(x, y) for x in range(2) for y in "ab"]
# [(0,'a'), (0,'b'), (1,'a'), (1,'b')]
flat = [cell for row in grid for cell in row]
```

## Generator expressions

Swap `[]` for `()` and nothing is built up front. Values are produced one at a time, which is ideal for feeding `sum`, `any`, `max` and friends:

```python
total = sum(n * n for n in range(1_000_000))   # no million-item list in memory
has_admin = any(user.startswith("admin") for user in users)
```

## When not to

If the comprehension needs more than one `for` plus a condition, or it has side effects (printing or appending elsewhere), write a normal loop. Comprehensions are for **building a value**.

--- quiz
?! What does this print?
```python
print([n * 2 for n in range(5) if n % 2])
```
- [0, 4, 8]
* [2, 6]
- [1, 3]
> `n % 2` is truthy for odd n (1 and 3), which are then doubled.

?! What does this print?
```python
words = ["apple", "fig", "kiwi"]
print({w[0]: len(w) for w in words})
```
* {'a': 5, 'f': 3, 'k': 4}
- {'apple': 5, 'fig': 3, 'kiwi': 4}
- [('a', 5), ('f', 3), ('k', 4)]
> The key is the first letter and the value is the length.

?! What does this print?
```python
grid = [[1, 2], [3, 4]]
print([cell for row in grid for cell in row])
```
- [[1, 2], [3, 4]]
* [1, 2, 3, 4]
- [1, 3, 2, 4]
> The outer loop comes first (rows), then the inner loop (cells), just like nested `for` statements.

?! What does this print?
```python
print(["big" if n > 2 else "small" for n in [1, 5]])
```
- ['big', 'small']
* ['small', 'big']
- ['small']
> A conditional expression at the front picks a value for *every* item, so nothing is filtered out.

? Why use `sum(x * x for x in data)` instead of `sum([x * x for x in data])`?
- It's the only form `sum` accepts
* It doesn't build a temporary list in memory
- It sorts the values first
- It's required for floats
> Both give the same answer, but the generator expression produces values lazily.

=== c02
title: Comprehension drills
kind: practice
level: 2
skills: list comprehensions, dict comprehensions, nested comprehensions
returns: squares_of_evens, word_lengths, flatten, transpose
summary: Four one-liners: filter, map to a dict, flatten and transpose.

--- task
Write each function body as a single comprehension.

1. `squares_of_evens(nums)` returns the squares of the even numbers, in order.
   - `squares_of_evens([1, 2, 3, 4])` → `[4, 16]`
2. `word_lengths(text)` returns `{word: length}` for each word in the text, **lowercased**.
   - `word_lengths("Hi There hi")` → `{"hi": 2, "there": 5}`
3. `flatten(matrix)` turns a list of lists into one list.
   - `flatten([[1, 2], [3], []])` → `[1, 2, 3]`
4. `transpose(matrix)` swaps rows and columns of a rectangular matrix.
   - `transpose([[1, 2, 3], [4, 5, 6]])` → `[[1, 4], [2, 5], [3, 6]]`

--- starter
def squares_of_evens(nums):
    pass


def word_lengths(text):
    pass


def flatten(matrix):
    pass


def transpose(matrix):
    pass

--- tests
def test_squares():
    """squares_of_evens() filters then squares"""
    expect(squares_of_evens([1, 2, 3, 4]), [4, 16])
    expect(squares_of_evens([-2, 0, 7]), [4, 0])

def test_word_lengths():
    """word_lengths() lowercases words"""
    expect(word_lengths("Hi There hi"), {"hi": 2, "there": 5})
    expect(word_lengths(""), {})

def test_flatten():
    """flatten() handles empty rows"""
    expect(flatten([[1, 2], [3], []]), [1, 2, 3])

def test_transpose():
    """transpose() swaps rows and columns"""
    expect(transpose([[1, 2, 3], [4, 5, 6]]), [[1, 4], [2, 5], [3, 6]])
    expect(transpose([[7]]), [[7]])

def test_comprehensions_used():
    """each answer uses a comprehension"""
    comps = [n for n in __import__("ast").walk(tree) if type(n).__name__ in ("ListComp", "DictComp")]
    check(len(comps) >= 4, f"Found {len(comps)} comprehension(s). Aim for one in each function.")

--- hints
- Square and filter: `[n * n for n in nums if ...]`.
- `{w: len(w) for w in text.lower().split()}`.
- Flatten: two `for` clauses, outer first.
- Transpose: for each column index `i`, collect `row[i]` from every row. `range(len(matrix[0]))` gives the column indexes. (Bonus: `[list(col) for col in zip(*matrix)]`.)

--- solution
def squares_of_evens(nums):
    return [n * n for n in nums if n % 2 == 0]


def word_lengths(text):
    return {word: len(word) for word in text.lower().split()}


def flatten(matrix):
    return [cell for row in matrix for cell in row]


def transpose(matrix):
    return [list(column) for column in zip(*matrix)]

--- notes
- `zip(*matrix)` is a famous idiom: `*` passes every row as a separate argument, and `zip` pairs up their first items, second items and so on. That *is* a transpose.
- Repeated words in a dict comprehension simply overwrite the same key, which is why `"hi"` appears once.
- Name the loop variable after what it holds (`row`, `cell`, `word`). One-letter names are fine only for tiny numeric loops.

=== c03
title: Sorting like a pro
kind: practice
level: 3
skills: sorted, key functions, lambda, tuples, min/max
returns: sort_by_last, top_n, longest_word, rank_words
summary: Use key functions to sort by last name, rank scores and find extremes.

--- lesson
`sorted(items, key=f)` calls `f` on each item and sorts by the results. `reverse=True` flips the order. Python's sort is **stable**: items with equal keys keep their original order. That lets you sort by several things by returning a tuple:

```python
people = [("ada", 36), ("bob", 25), ("cy", 36)]
sorted(people, key=lambda p: (-p[1], p[0]))   # age high→low, then name
```

`min`, `max` take the same `key=`: `max(words, key=len)`.

--- task
1. `sort_by_last(names)` sorts `"First Last"` strings by last name, then first name (case-insensitive).
   - `["Grace Hopper", "Alan Turing", "Ada Lovelace", "alan Hopper"]` → `["alan Hopper", "Grace Hopper", "Ada Lovelace", "Alan Turing"]`
2. `top_n(scores, n)` takes a dict `{name: score}` and returns the best `n` as `(name, score)` tuples, highest score first and ties by name.
3. `longest_word(text)` returns the longest word, ignoring the punctuation `.,!?;:` around words. On a tie, the **first** one wins.
   - `longest_word("Hi, wonderful world!")` → `"wonderful"`
4. `rank_words(words)` sorts by length (short first), then alphabetically.

--- starter
def sort_by_last(names):
    pass


def top_n(scores, n):
    pass


def longest_word(text):
    pass


def rank_words(words):
    pass

--- tests
def test_last_names():
    """sort_by_last() orders by last then first name"""
    names = ["Grace Hopper", "Alan Turing", "Ada Lovelace", "alan Hopper"]
    expect(sort_by_last(names), ["alan Hopper", "Grace Hopper", "Ada Lovelace", "Alan Turing"])

def test_last_names_untouched():
    """sort_by_last() doesn't change the input list"""
    names = ["B b", "A a"]
    sort_by_last(names)
    expect(names, ["B b", "A a"])

def test_top_n():
    """top_n() ranks by score then name"""
    scores = {"cy": 90, "ada": 95, "bob": 90, "dee": 70}
    expect(top_n(scores, 3), [("ada", 95), ("bob", 90), ("cy", 90)])
    expect(top_n(scores, 10)[-1], ("dee", 70))

def test_longest():
    """longest_word() strips punctuation"""
    expect(longest_word("Hi, wonderful world!"), "wonderful")

def test_longest_tie():
    """longest_word() keeps the first on ties"""
    expect(longest_word("cat dog emu"), "cat")

def test_rank():
    """rank_words() sorts by length then alphabet"""
    expect(rank_words(["pear", "fig", "apple", "kiwi", "ab"]), ["ab", "fig", "kiwi", "pear", "apple"])

--- hints
- `name.split()` gives `[first, last]`. Return `(last.lower(), first.lower())` as the key.
- `sorted()` returns a new list, so the input stays as it was.
- `sorted(scores.items(), key=lambda kv: (-kv[1], kv[0]))[:n]`
- `word.strip(".,!?;:")` trims punctuation from both ends. `max` returns the first maximal item.

--- solution
def sort_by_last(names):
    def key(full):
        first, last = full.split()
        return last.lower(), first.lower()
    return sorted(names, key=key)


def top_n(scores, n):
    ranked = sorted(scores.items(), key=lambda kv: (-kv[1], kv[0]))
    return ranked[:n]


def longest_word(text):
    words = [w.strip(".,!?;:") for w in text.split()]
    return max(words, key=len)


def rank_words(words):
    return sorted(words, key=lambda w: (len(w), w))

--- notes
- When a key needs more than one expression, a small named inner function beats a cramped lambda.
- `dict.items()` gives `(key, value)` tuples, which is exactly the shape `top_n` returns.
- Slicing past the end (`[:10]` on 4 items) is safe and just returns everything.
- `max(..., key=len)` returns the *first* longest item because it only replaces its best answer on a strictly bigger key.

=== c04
title: Errors and exceptions
kind: read
level: 2
skills: try/except/else/finally, raise, custom exceptions, EAFP
summary: Catch the right errors, raise your own, and use else/finally properly.

--- lesson
## Catch what you expect

```python
try:
    value = int(text)
except ValueError:
    value = 0
```

Catch **specific** exceptions. A bare `except:` also swallows typos (`NameError`) and Ctrl+C.

## The full shape

```python
try:
    f = open(path)
except FileNotFoundError as e:
    print("missing:", e)
else:
    data = f.read()      # runs only if no exception happened
    f.close()
finally:
    print("always runs") # cleanup, success or failure
```

## Raising

```python
def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError(f"amount must be positive, got {amount}")
    ...
```

Raise early with a message that says *what* was wrong and *what value* caused it.

## Your own exception types

```python
class InsufficientFunds(ValueError):
    """Raised when a withdrawal exceeds the balance."""
```

Subclassing `ValueError` means callers can catch it specifically or as a plain `ValueError`.

## EAFP vs LBYL

Python style prefers **EAFP** ("easier to ask forgiveness than permission"): try it and handle the failure. The alternative is **LBYL** ("look before you leap"): check everything first. `d[key]` inside `try/except KeyError` is EAFP, and `if key in d:` is LBYL. Both are fine; EAFP avoids race conditions and double lookups.

## Common built-ins

`ValueError` (right type, bad value), `TypeError` (wrong type), `KeyError`, `IndexError`, `ZeroDivisionError`, `FileNotFoundError`, `AttributeError`.

--- quiz
?! What does this print?
```python
try:
    n = int("3.5")
except ValueError:
    n = -1
print(n)
```
- 3
- 3.5
* -1
> `int()` can't parse "3.5", so a ValueError is raised and handled.

?! What does this print?
```python
def f():
    try:
        return "try"
    finally:
        print("cleanup")
print(f())
```
- try
* cleanup\ntry
- try\ncleanup
> `finally` runs before the function actually returns, so "cleanup" prints first.

?! What does this print?
```python
try:
    x = 10 / 2
except ZeroDivisionError:
    print("zero")
else:
    print("ok", x)
```
* ok 5.0
- zero
- ok 5
> `else` runs only when the `try` block raised nothing.

?! What does this print?
```python
class Oops(ValueError):
    pass
try:
    raise Oops("bad")
except ValueError as e:
    print(type(e).__name__, e)
```
- ValueError bad
* Oops bad
- Error
> An `except ValueError` also catches its subclasses, and the object keeps its real type.

? Which is the best handler for reading a number typed by a user?
- `except:`
- `except Exception:`
* `except ValueError:`
- `except TypeError:`
> `int("abc")` raises ValueError. Catch only that, so real bugs still surface.

=== c05
title: Safe parsing
kind: practice
level: 3
skills: exceptions, custom exceptions, string parsing, enumerate
returns: safe_int, parse_config
summary: Parse numbers and config lines, raising clear errors with line numbers.

--- task
1. `safe_int(text, default=0)` returns `int(text)` (surrounding spaces allowed), or `default` if the text isn't a whole number.
2. Define `class ConfigError(ValueError)`.
3. `parse_config(lines)` turns lines like `"name = forge"` into a dict:
   - Strip spaces around keys and values.
   - Skip blank lines and lines starting with `#` (after leading spaces).
   - A line without `=`, or with an empty key, raises `ConfigError` with a message starting `"line N:"` (counting from 1).
   - A key that appears twice raises `ConfigError("line N: duplicate key 'name'")`.
   - Only split on the **first** `=`: `"url = a=b"` → `{"url": "a=b"}`.

--- starter
def safe_int(text, default=0):
    pass


# define ConfigError here


def parse_config(lines):
    pass

--- tests
def test_safe_int():
    """safe_int() parses and falls back"""
    expect(safe_int("42"), 42)
    expect(safe_int(" -7 "), -7)
    expect(safe_int("4.2"), 0)
    expect(safe_int("abc", default=None), None)

def test_config_error_type():
    """ConfigError is a ValueError"""
    check(issubclass(ConfigError, ValueError), "ConfigError should subclass ValueError")

def test_parse_basic():
    """parse_config() reads key = value pairs"""
    lines = ["# settings", "", "name = forge", "  level=3 ", "url = a=b"]
    expect(parse_config(lines), {"name": "forge", "level": "3", "url": "a=b"})

def test_parse_missing_equals():
    """parse_config() reports the bad line number"""
    err = expect_raises(ConfigError, parse_config, ["a = 1", "oops"])
    check(str(err).startswith("line 2:"), f"message should start with 'line 2:', got {str(err)!r}")

def test_parse_empty_key():
    """parse_config() rejects an empty key"""
    err = expect_raises(ConfigError, parse_config, [" = value"])
    check(str(err).startswith("line 1:"), f"got {str(err)!r}")

def test_parse_duplicate():
    """parse_config() rejects duplicate keys"""
    err = expect_raises(ConfigError, parse_config, ["a=1", "# x", "a=2"])
    expect(str(err), "line 3: duplicate key 'a'")

--- hints
- `try: return int(text) except ValueError: return default`. `int(" 5 ")` already ignores spaces.
- `class ConfigError(ValueError): pass`, or give it a docstring instead of `pass`.
- `for number, raw in enumerate(lines, start=1):`
- `key, sep, value = line.partition("=")` splits on the first `=`, and `sep` is `""` when there isn't one.

--- solution
def safe_int(text, default=0):
    try:
        return int(text)
    except ValueError:
        return default


class ConfigError(ValueError):
    """A config line couldn't be understood."""


def parse_config(lines):
    """Parse 'key = value' lines into a dict, skipping blanks and # comments."""
    config = {}
    for number, raw in enumerate(lines, start=1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        key, sep, value = line.partition("=")
        key = key.strip()
        if not sep:
            raise ConfigError(f"line {number}: expected 'key = value', got {raw!r}")
        if not key:
            raise ConfigError(f"line {number}: missing key before '='")
        if key in config:
            raise ConfigError(f"line {number}: duplicate key {key!r}")
        config[key] = value.strip()
    return config

--- notes
- `str.partition` always returns three parts, so there's no `IndexError` to guard against, and the empty separator tells you `=` was missing.
- `enumerate(..., start=1)` gives human line numbers without `+ 1` scattered around.
- `{key!r}` uses `repr()`, which adds the quotes: `'a'`. That makes empty strings and stray spaces visible in error messages.
- A docstring is a valid class body, so you don't need `pass`.
- The guard-clause style (`continue` / `raise` early) keeps the happy path unindented at the bottom.

=== c06
title: enumerate, zip, any, all
kind: practice
level: 2
skills: enumerate, zip, any, all, unpacking
returns: pairwise_diff, full_names, all_unique, positions, numbered
summary: Replace index juggling with the built-ins made for it.

--- task
1. `pairwise_diff(nums)` returns the differences between neighbors.
   - `pairwise_diff([1, 4, 9, 16])` → `[3, 5, 7]`
2. `full_names(firsts, lasts)` returns `"First Last"` strings, stopping at the shorter list.
3. `all_unique(items)` returns `True` if no item repeats.
4. `positions(items, target)` returns every index where `target` appears.
5. `numbered(lines)` returns `["1. first", "2. second", ...]`.

Try not to use `range(len(...))` anywhere.

--- starter
def pairwise_diff(nums):
    pass


def full_names(firsts, lasts):
    pass


def all_unique(items):
    pass


def positions(items, target):
    pass


def numbered(lines):
    pass

--- tests
def test_pairwise():
    """pairwise_diff() subtracts neighbors"""
    expect(pairwise_diff([1, 4, 9, 16]), [3, 5, 7])
    expect(pairwise_diff([5]), [])

def test_full_names():
    """full_names() pairs and stops at the shorter list"""
    expect(full_names(["Ada", "Alan", "Grace"], ["Lovelace", "Turing"]), ["Ada Lovelace", "Alan Turing"])

def test_all_unique():
    """all_unique() detects repeats"""
    expect(all_unique([1, 2, 3]), True)
    expect(all_unique("hello"), False)
    expect(all_unique([]), True)

def test_positions():
    """positions() finds every index"""
    expect(positions("banana", "a"), [1, 3, 5])
    expect(positions([1, 2], 9), [])

def test_numbered():
    """numbered() counts from 1"""
    expect(numbered(["first", "second"]), ["1. first", "2. second"])

def test_no_range_len():
    """no range(len(...))"""
    check("range(len(" not in source.replace(" ", ""), "Use enumerate/zip instead of range(len(...)).")

--- hints
- `zip(nums, nums[1:])` pairs each number with the next one.
- `zip` stops at the shorter input automatically.
- A set drops duplicates, so compare lengths.
- `[i for i, item in enumerate(items) if item == target]`
- `enumerate(lines, start=1)`

--- solution
def pairwise_diff(nums):
    return [b - a for a, b in zip(nums, nums[1:])]


def full_names(firsts, lasts):
    return [f"{first} {last}" for first, last in zip(firsts, lasts)]


def all_unique(items):
    items = list(items)
    return len(set(items)) == len(items)


def positions(items, target):
    return [i for i, item in enumerate(items) if item == target]


def numbered(lines):
    return [f"{n}. {line}" for n, line in enumerate(lines, start=1)]

--- notes
- `zip(seq, seq[1:])` is the classic "neighbors" idiom. Python 3.10+ also has `itertools.pairwise(seq)`.
- Unpacking in the loop header (`for a, b in ...`) names both values at once, so you never write `pair[0]`.
- `zip(..., strict=True)` (3.10+) raises if lengths differ. Use it when a mismatch would be a bug.
- `all_unique` converts to a list first so it also works with one-shot iterators.

=== c07
title: Text processing and format specs
kind: read
level: 2
skills: format specs, str methods, alignment, string building
summary: Align columns, format numbers, and the string methods for cleaning real text.

--- lesson
## The format spec mini-language

Inside `{value:spec}` the spec reads **fill, align, width, grouping, precision, type**:

| Spec | Result for `3.14159` / `"py"` / `1234567` |
|---|---|
| `:.2f` | `3.14` |
| `:8.2f` | `    3.14` (width 8) |
| `:<6` | `py    ` (left) |
| `:>6` | `    py` (right) |
| `:^6` | `  py  ` (center) |
| `:*^6` | `**py**` (fill with `*`) |
| `:,` | `1,234,567` |
| `:_` | `1_234_567` |
| `:.1%` | `0.256` becomes `25.6%` |
| `:08.3f` | `0003.142` |
| `:x` / `:b` | hex / binary for ints |

Width can be dynamic: `f"{name:<{width}}"`.

## Cleaning text

```python
line = "  Name:   Ada Lovelace \n"
line.strip()                 # trim both ends ('\n' included)
line.split(":", 1)           # split only once
" ".join(line.split())       # collapse runs of spaces
"ada".capitalize()           # 'Ada'
"ada lovelace".title()       # 'Ada Lovelace'
"report.csv".endswith((".csv", ".tsv"))   # tuple of options
"x".center(5, "-")           # '--x--'
"5".zfill(3)                 # '005'
"a\tb".expandtabs(4)
```

## Building text

Collect pieces in a list and `"\n".join(lines)` once at the end. Triple-quoted strings keep line breaks. `textwrap.dedent` removes common indentation.

--- quiz
?! What does this print?
```python
print(f"[{'py':^6}]")
```
- [py    ]
* [  py  ]
- [    py]
> `^` centers within a width of 6.

?! What does this print?
```python
print(f"{0.4567:.1%}")
```
- 0.5%
* 45.7%
- 46%
> `%` multiplies by 100 and adds a percent sign, here with one decimal.

?! What does this print?
```python
print(" ".join("  too    many   spaces ".split()))
```
* too many spaces
- too    many   spaces
- toomanyspaces
> `split()` with no argument drops all runs of whitespace.

?! What does this print?
```python
width = 5
print(f"{'ab':>{width}}|")
```
- ab   |
* `   ab|`
- ab|
> Nested braces let the width come from a variable.

?! What does this print?
```python
print("key: value: more".split(":", 1))
```
- ['key', ' value', ' more']
* ['key', ' value: more']
- ['key: value', ' more']
> `maxsplit=1` splits only at the first colon.

=== c08
title: Text layout
kind: practice
level: 3
skills: format specs, max, join, word wrapping
returns: format_table, wrap_text
summary: Print aligned tables and wrap paragraphs to a width.

--- task
1. `format_table(headers, rows)` returns a single string:
   - Each column is as wide as its longest cell (header included).
   - Cells are left-aligned, columns are separated by `" | "`, and there's no trailing space at line ends.
   - A separator line of `-` goes under the header, using `"-+-"` between columns.
   - Cells can be any value. Convert them with `str()`.
   ```
   name  | lang   | year
   ------+--------+-----
   Ada   | Python | 1991
   Grace | COBOL  | 59
   ```
2. `wrap_text(text, width)` returns a list of lines. Words are packed greedily (as many as fit, separated by single spaces) and no line exceeds `width`, unless a single word is longer than `width`, in which case it sits on its own line.

--- starter
def format_table(headers, rows):
    pass


def wrap_text(text, width):
    pass


if __name__ == "__main__":
    print(format_table(["name", "lang", "year"], [["Ada", "Python", 1991], ["Grace", "COBOL", 59]]))
    for line in wrap_text("The quick brown fox jumps over the lazy dog", 12):
        print(line)

--- tests
def test_table():
    """format_table() aligns columns"""
    got = format_table(["name", "lang", "year"], [["Ada", "Python", 1991], ["Grace", "COBOL", 59]])
    want = "name  | lang   | year\n------+--------+-----\nAda   | Python | 1991\nGrace | COBOL  | 59"
    expect(got, want)

def test_table_no_trailing_spaces():
    """format_table() leaves no trailing spaces"""
    got = format_table(["a", "bbbb"], [["x", "y"]])
    check(all(line == line.rstrip() for line in got.splitlines()), "a line ends with spaces")

def test_wrap():
    """wrap_text() packs words greedily"""
    expect(wrap_text("The quick brown fox jumps over the lazy dog", 12),
           ["The quick", "brown fox", "jumps over", "the lazy dog"])

def test_wrap_long_word():
    """wrap_text() puts an over-long word on its own line"""
    expect(wrap_text("a supercalifragilistic b", 5), ["a", "supercalifragilistic", "b"])

def test_wrap_spaces():
    """wrap_text() ignores extra whitespace"""
    expect(wrap_text("  one   two\nthree ", 20), ["one two three"])

--- hints
- Make every row a list of strings first: `[headers] + [[str(c) for c in row] for row in rows]`.
- Column widths: `[max(len(row[i]) for row in table) for i in range(len(headers))]`, or use `zip(*table)`.
- `cell.ljust(w)` or `f"{cell:<{w}}"`, then `.rstrip()` each line.
- For wrapping, keep a `current` list of words and its length. Start a new line when adding the next word (plus a space) would pass `width`.

--- solution
def format_table(headers, rows):
    """Render rows as a left-aligned text table with a header rule."""
    table = [[str(cell) for cell in row] for row in [headers, *rows]]
    widths = [max(len(cell) for cell in column) for column in zip(*table)]

    def render(cells):
        return " | ".join(f"{cell:<{w}}" for cell, w in zip(cells, widths)).rstrip()

    rule = "-+-".join("-" * w for w in widths)
    return "\n".join([render(table[0]), rule] + [render(row) for row in table[1:]])


def wrap_text(text, width):
    """Greedy word wrap: as many words per line as fit in width."""
    lines, current = [], []
    length = 0
    for word in text.split():
        needed = len(word) if not current else length + 1 + len(word)
        if current and needed > width:
            lines.append(" ".join(current))
            current, length = [word], len(word)
        else:
            current.append(word)
            length = needed
    if current:
        lines.append(" ".join(current))
    return lines


if __name__ == "__main__":
    print(format_table(["name", "lang", "year"], [["Ada", "Python", 1991], ["Grace", "COBOL", 59]]))
    for line in wrap_text("The quick brown fox jumps over the lazy dog", 12):
        print(line)

--- notes
- Normalizing everything to strings first means the width math never has to think about types.
- `[headers, *rows]` unpacks `rows` into a new list, a neat way to prepend without mutating the caller's data.
- A small inner `render` function removes duplication between the header and body lines.
- The standard library already has `textwrap.wrap(text, width)`. Writing your own once shows you exactly what it does. In real code, use the library.

=== c09
title: Recursion
kind: practice
level: 3
skills: recursion, base cases, isinstance, memoization
returns: sum_digits, flatten_deep, depth, stair_ways
summary: Solve self-similar problems by calling the function on a smaller piece.

--- lesson
A recursive function solves a problem by calling itself on a **smaller** version and needs a **base case** that stops the chain:

```python
def countdown(n):
    if n == 0:          # base case
        return ["liftoff"]
    return [n] + countdown(n - 1)   # smaller problem
```

Python stops at about 1000 nested calls (`RecursionError`), so recursion suits *tree-shaped* data (nested lists, folders, JSON) more than long counting loops.

--- task
1. `sum_digits(n)` adds the digits of a non-negative int **recursively**: `sum_digits(1234)` → `10`.
2. `flatten_deep(items)` flattens lists nested to any depth: `[1, [2, [3, [4]]], 5]` → `[1, 2, 3, 4, 5]`.
3. `depth(items)` returns how deeply a list is nested: `[]` → `1`, `[1, [2]]` → `2`, `[[[]]]` → `3`. A non-list value has depth `0`.
4. `stair_ways(n)` counts the ways to climb `n` stairs taking 1 or 2 steps at a time: `stair_ways(3)` → `3`, `stair_ways(0)` → `1`. It must handle `n = 80` quickly.

--- starter
def sum_digits(n):
    pass


def flatten_deep(items):
    pass


def depth(items):
    pass


def stair_ways(n):
    pass

--- tests
def test_sum_digits():
    """sum_digits() adds digits"""
    expect(sum_digits(1234), 10)
    expect(sum_digits(7), 7)
    expect(sum_digits(0), 0)

def test_sum_digits_recursive():
    """sum_digits() calls itself"""
    import ast
    fn = next((n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef) and n.name == "sum_digits"), None)
    called = fn and any(isinstance(c, ast.Call) and getattr(c.func, "id", "") == "sum_digits" for c in ast.walk(fn))
    check(called, "Solve sum_digits recursively: it should call itself.")

def test_flatten_deep():
    """flatten_deep() handles any nesting"""
    expect(flatten_deep([1, [2, [3, [4]]], 5]), [1, 2, 3, 4, 5])
    expect(flatten_deep([[], [[]], "ab"]), ["ab"])

def test_depth():
    """depth() measures nesting"""
    expect(depth([]), 1)
    expect(depth([1, [2]]), 2)
    expect(depth([[[]]]), 3)
    expect(depth(5), 0)

def test_stairs_small():
    """stair_ways() small cases"""
    expect([stair_ways(n) for n in range(6)], [1, 1, 2, 3, 5, 8])

def test_stairs_fast():
    """stair_ways(80) finishes quickly"""
    expect(stair_ways(80), 37889062373143906)

--- hints
- `sum_digits`: the last digit is `n % 10`, and the rest is `n // 10`. Base case: `n < 10`.
- `flatten_deep`: loop over items; if `isinstance(item, list)`, extend with `flatten_deep(item)`, else append.
- `depth` of a list = 1 + the biggest depth of its items (0 if it's empty).
- `stair_ways(n) = stair_ways(n - 1) + stair_ways(n - 2)`, which is slow without caching. Put `@functools.cache` above the def.

--- solution
from functools import cache


def sum_digits(n):
    if n < 10:
        return n
    return n % 10 + sum_digits(n // 10)


def flatten_deep(items):
    flat = []
    for item in items:
        if isinstance(item, list):
            flat.extend(flatten_deep(item))
        else:
            flat.append(item)
    return flat


def depth(items):
    if not isinstance(items, list):
        return 0
    return 1 + max((depth(item) for item in items), default=0)


@cache
def stair_ways(n):
    if n <= 1:
        return 1
    return stair_ways(n - 1) + stair_ways(n - 2)

--- notes
- `max(..., default=0)` handles the empty list without a special `if`.
- `@cache` remembers results by argument, so the naive exponential recursion becomes linear. Without it, `stair_ways(80)` would take longer than the universe has existed. That's the core idea of dynamic programming.
- Recursion shines on tree-shaped data like `flatten_deep`. For plain counting, a loop is simpler and avoids the recursion limit.

=== c10
title: Files with pathlib
kind: practice
level: 3
skills: pathlib, open, with, encoding, file modes
returns: load_lines, count_file
summary: Write, append and read text files safely with pathlib and context managers.

--- lesson
```python
from pathlib import Path

path = Path("notes") / "today.txt"     # / joins path parts on any OS
path.parent.mkdir(parents=True, exist_ok=True)
path.write_text("hello\n", encoding="utf-8")
text = path.read_text(encoding="utf-8")

with open(path, "a", encoding="utf-8") as f:   # "a" appends, "w" overwrites
    f.write("another line\n")

with open(path, encoding="utf-8") as f:
    for line in f:              # reads one line at a time, newline included
        print(line.rstrip("\n"))

path.exists(), path.suffix, path.stem, path.name
```

`with` closes the file even if an error happens. Always pass `encoding="utf-8"`, because the default differs between Windows and Linux.

> Files you write in this app live in a temporary in-browser file system, so experiment freely.

--- task
1. `save_lines(path, lines)` writes each item on its own line (ending with `\n`) and creates missing parent folders.
2. `append_line(path, line)` adds one line to the end, creating the file if needed.
3. `load_lines(path)` returns the lines **without** trailing newlines. It returns `[]` if the file doesn't exist.
4. `count_file(path)` returns `{"lines": n, "words": n, "chars": n}`, where chars counts every character in the file, newlines included.

`path` may be a string or a `Path`.

--- starter
from pathlib import Path


def save_lines(path, lines):
    pass


def append_line(path, line):
    pass


def load_lines(path):
    pass


def count_file(path):
    pass

--- tests
import tempfile
from pathlib import Path

def test_round_trip():
    """save_lines() then load_lines()"""
    with tempfile.TemporaryDirectory() as d:
        p = Path(d) / "a" / "b" / "notes.txt"
        save_lines(p, ["one", "two"])
        expect(p.read_text(encoding="utf-8"), "one\ntwo\n")
        expect(load_lines(p), ["one", "two"])

def test_str_paths():
    """works with string paths"""
    with tempfile.TemporaryDirectory() as d:
        p = d + "/s.txt"
        save_lines(p, ["x"])
        expect(load_lines(p), ["x"])

def test_append():
    """append_line() creates then appends"""
    with tempfile.TemporaryDirectory() as d:
        p = Path(d) / "log.txt"
        append_line(p, "first")
        append_line(p, "second")
        expect(load_lines(p), ["first", "second"])

def test_missing():
    """load_lines() of a missing file is []"""
    with tempfile.TemporaryDirectory() as d:
        expect(load_lines(Path(d) / "nope.txt"), [])

def test_count():
    """count_file() counts lines, words, chars"""
    with tempfile.TemporaryDirectory() as d:
        p = Path(d) / "c.txt"
        p.write_text("hello world\nbye\n", encoding="utf-8")
        expect(count_file(p), {"lines": 2, "words": 3, "chars": 16})

def test_unicode():
    """files use UTF-8"""
    with tempfile.TemporaryDirectory() as d:
        p = Path(d) / "u.txt"
        save_lines(p, ["Привет", "café"])
        expect(load_lines(p), ["Привет", "café"])

--- hints
- `path = Path(path)` at the top of each function accepts both strings and Paths.
- `path.parent.mkdir(parents=True, exist_ok=True)`
- `open(path, "a", encoding="utf-8")` appends and creates the file if it's missing.
- `text.splitlines()` drops the newline characters for you.
- `try: ... except FileNotFoundError: return []`

--- solution
from pathlib import Path


def save_lines(path, lines):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("".join(f"{line}\n" for line in lines), encoding="utf-8")


def append_line(path, line):
    with open(path, "a", encoding="utf-8") as f:
        f.write(f"{line}\n")


def load_lines(path):
    try:
        return Path(path).read_text(encoding="utf-8").splitlines()
    except FileNotFoundError:
        return []


def count_file(path):
    text = Path(path).read_text(encoding="utf-8")
    return {"lines": len(text.splitlines()), "words": len(text.split()), "chars": len(text)}

--- notes
- Converting with `Path(path)` once at the top is the standard way to accept "anything path-like". `open()` already accepts both, which is why `append_line` doesn't need it.
- `load_lines` uses EAFP: it tries to read and handles `FileNotFoundError`, instead of checking `exists()` first (the file could vanish between the check and the read).
- For huge files, loop over `open(...)` line by line instead of `read_text()`, so you never hold the whole file in memory.

=== c11
title: collections power tools
kind: practice
level: 3
skills: Counter, defaultdict, sorted, str.translate
returns: group_by_first_letter, most_common_words, anagram_groups
summary: Counter, defaultdict and canonical keys for grouping and counting.

--- lesson
```python
from collections import Counter, defaultdict

Counter("banana")                 # Counter({'a': 3, 'n': 2, 'b': 1})
Counter(words).most_common(3)     # [(word, count), ...] highest first; ties keep first-seen order

groups = defaultdict(list)        # missing keys start as []
groups["fruit"].append("fig")     # no KeyError, no setdefault
```

A **canonical key** turns things that should group together into the same key. For example, `"".join(sorted(word))` gives every anagram the same key.

--- task
1. `group_by_first_letter(words)` returns a regular `dict` mapping a lowercase first letter to the **sorted** list of words starting with it (case-insensitive grouping, original spelling kept).
   - `["banana", "Apple", "avocado", "blueberry"]` → `{"b": ["banana", "blueberry"], "a": ["Apple", "avocado"]}`
2. `most_common_words(text, n)` lowercases the text, splits on whitespace, strips `.,!?;:"'()` from each word, ignores empty strings, and returns the top `n` `(word, count)` pairs. Ties keep first-appearance order.
3. `anagram_groups(words)` returns lists of words that are anagrams of each other (case-insensitive), **only groups with 2+ words**, in order of each group's first word.
   - `["listen", "google", "Silent", "enlist", "cat", "act"]` → `[["listen", "Silent", "enlist"], ["cat", "act"]]`

--- starter
from collections import Counter, defaultdict


def group_by_first_letter(words):
    pass


def most_common_words(text, n):
    pass


def anagram_groups(words):
    pass

--- tests
def test_group_letters():
    """group_by_first_letter() groups and sorts"""
    got = group_by_first_letter(["banana", "Apple", "avocado", "blueberry"])
    expect(got, {"b": ["banana", "blueberry"], "a": ["Apple", "avocado"]})
    expect(type(got), dict, "should return a plain dict")

def test_common_words():
    """most_common_words() strips punctuation and counts"""
    text = 'The cat. The dog! "The" bird, the cat? A dog.'
    expect(most_common_words(text, 3), [("the", 4), ("cat", 2), ("dog", 2)])

def test_common_words_ignores_empty():
    """most_common_words() ignores pure punctuation"""
    expect(most_common_words("hi -- ... hi", 5), [("hi", 2), ("--", 1)])

def test_anagrams():
    """anagram_groups() finds groups of 2+"""
    words = ["listen", "google", "Silent", "enlist", "cat", "act"]
    expect(anagram_groups(words), [["listen", "Silent", "enlist"], ["cat", "act"]])
    expect(anagram_groups(["one"]), [])

--- hints
- `defaultdict(list)`, append each word under `word[0].lower()`, then build `{k: sorted(v) for k, v in groups.items()}`.
- `sorted()` on mixed case: uppercase sorts before lowercase, which is fine here.
- `word.strip('.,!?;:"\'()')`, then skip it if the result is empty. `Counter(words).most_common(n)`
- Anagram key: `"".join(sorted(word.lower()))`. dict/defaultdict keep insertion order.

--- solution
from collections import Counter, defaultdict

PUNCTUATION = ".,!?;:\"'()"


def group_by_first_letter(words):
    groups = defaultdict(list)
    for word in words:
        groups[word[0].lower()].append(word)
    return {letter: sorted(group) for letter, group in groups.items()}


def most_common_words(text, n):
    words = (w.strip(PUNCTUATION) for w in text.lower().split())
    return Counter(w for w in words if w).most_common(n)


def anagram_groups(words):
    groups = defaultdict(list)
    for word in words:
        groups["".join(sorted(word.lower()))].append(word)
    return [group for group in groups.values() if len(group) > 1]

--- notes
- Converting the `defaultdict` back to a plain `dict` at the end keeps callers from accidentally creating keys just by looking them up.
- A module-level `PUNCTUATION` constant names the magic string once. The stdlib also has `string.punctuation`.
- `Counter.most_common` sorts by count but is stable, so ties stay in first-seen order because Counter remembers insertion order.
- The anagram key `sorted(word)` is the "canonical form" trick: transform each item so that things which belong together become equal.

=== c12
title: Inventory system
kind: build
level: 3
skills: nested dicts, exceptions, sorting, formatting
returns: low_stock, total_value, report
summary: A small stock-keeping module with validation, queries and a formatted report.

--- task
An inventory is a dict: `{sku: {"name": str, "qty": int, "price": float}}`. The functions change it **in place**.

**Part 1: `add_item(inv, sku, name, qty, price)`**
- `ValueError` if the sku already exists, `qty` is negative, or `price` is negative.

**Part 2: `remove_stock(inv, sku, qty)`**
- `KeyError` for an unknown sku. `ValueError` if `qty <= 0` or there isn't enough stock.
- Returns the remaining quantity.

**Part 3: `restock(inv, sku, qty)`** adds stock (`KeyError` / `ValueError` as above) and returns the new quantity.

**Part 4: queries**
- `low_stock(inv, threshold=5)` returns the skus with `qty < threshold`, lowest qty first, ties by sku.
- `total_value(inv)` returns the sum of qty × price, rounded to 2 decimals.

**Part 5: `report(inv)`** returns lines sorted by sku: `f"{sku:<8}{name:<16}{qty:>5}{price:>9.2f}"`, then a final line `f"{'TOTAL':<29}{value:>9.2f}"`.

--- starter
def add_item(inv, sku, name, qty, price):
    pass


def remove_stock(inv, sku, qty):
    pass


def restock(inv, sku, qty):
    pass


def low_stock(inv, threshold=5):
    pass


def total_value(inv):
    pass


def report(inv):
    pass


if __name__ == "__main__":
    inv = {}
    add_item(inv, "A100", "Bolt", 120, 0.15)
    add_item(inv, "B200", "Bracket", 4, 2.5)
    remove_stock(inv, "A100", 20)
    print("\n".join(report(inv)))

--- tests
def make():
    inv = {}
    add_item(inv, "B200", "Bracket", 4, 2.5)
    add_item(inv, "A100", "Bolt", 120, 0.15)
    add_item(inv, "C300", "Cable 2m", 4, 7.99)
    return inv

def test_add():
    """Part 1: add_item() stores the item"""
    inv = make()
    expect(inv["A100"], {"name": "Bolt", "qty": 120, "price": 0.15})

def test_add_rejects():
    """Part 1: add_item() rejects duplicates and negatives"""
    inv = make()
    expect_raises(ValueError, add_item, inv, "A100", "Again", 1, 1.0)
    expect_raises(ValueError, add_item, inv, "Z1", "Neg", -1, 1.0)
    expect_raises(ValueError, add_item, inv, "Z2", "Neg", 1, -0.01)

def test_remove():
    """Part 2: remove_stock() returns what's left"""
    inv = make()
    expect(remove_stock(inv, "A100", 20), 100)
    expect(inv["A100"]["qty"], 100)

def test_remove_errors():
    """Part 2: remove_stock() validates"""
    inv = make()
    expect_raises(KeyError, remove_stock, inv, "NOPE", 1)
    expect_raises(ValueError, remove_stock, inv, "B200", 5)
    expect_raises(ValueError, remove_stock, inv, "B200", 0)
    expect(inv["B200"]["qty"], 4, "a failed removal must not change stock")

def test_restock():
    """Part 3: restock() adds stock"""
    inv = make()
    expect(restock(inv, "B200", 6), 10)
    expect_raises(KeyError, restock, inv, "NOPE", 1)
    expect_raises(ValueError, restock, inv, "B200", -3)

def test_low_stock():
    """Part 4: low_stock() order"""
    inv = make()
    remove_stock(inv, "C300", 1)
    expect(low_stock(inv), ["C300", "B200"])
    expect(low_stock(inv, threshold=200), ["C300", "B200", "A100"])

def test_total():
    """Part 4: total_value() rounds to cents"""
    expect(total_value(make()), 59.96)
    expect(total_value({}), 0)

def test_report():
    """Part 5: report() formats columns"""
    lines = report(make())
    expect(lines[0], "A100    Bolt              120     0.15")
    expect(lines[2], "C300    Cable 2m            4     7.99")
    expect(lines[-1], "TOTAL                            59.96")
    expect(len(lines), 4)

--- hints
- Validate *before* changing anything, so a failed call leaves the inventory untouched.
- `inv[sku]` raises KeyError on its own, but an explicit `if sku not in inv: raise KeyError(sku)` reads clearer.
- A shared helper like `_check_qty(qty)` keeps the `qty <= 0` rule in one place.
- `sorted(inv, key=lambda s: (inv[s]["qty"], s))` for low stock.

--- solution
def _require(inv, sku):
    if sku not in inv:
        raise KeyError(f"unknown sku {sku!r}")
    return inv[sku]


def _positive(qty):
    if qty <= 0:
        raise ValueError(f"quantity must be positive, got {qty}")


def add_item(inv, sku, name, qty, price):
    if sku in inv:
        raise ValueError(f"sku {sku!r} already exists")
    if qty < 0 or price < 0:
        raise ValueError("quantity and price can't be negative")
    inv[sku] = {"name": name, "qty": qty, "price": price}


def remove_stock(inv, sku, qty):
    item = _require(inv, sku)
    _positive(qty)
    if qty > item["qty"]:
        raise ValueError(f"only {item['qty']} of {sku} in stock")
    item["qty"] -= qty
    return item["qty"]


def restock(inv, sku, qty):
    item = _require(inv, sku)
    _positive(qty)
    item["qty"] += qty
    return item["qty"]


def low_stock(inv, threshold=5):
    low = [sku for sku, item in inv.items() if item["qty"] < threshold]
    return sorted(low, key=lambda sku: (inv[sku]["qty"], sku))


def total_value(inv):
    return round(sum(item["qty"] * item["price"] for item in inv.values()), 2)


def report(inv):
    """One line per sku plus a TOTAL line."""
    lines = [f"{sku:<8}{item['name']:<16}{item['qty']:>5}{item['price']:>9.2f}"
             for sku, item in sorted(inv.items())]
    lines.append(f"{'TOTAL':<29}{total_value(inv):>9.2f}")
    return lines


if __name__ == "__main__":
    inv = {}
    add_item(inv, "A100", "Bolt", 120, 0.15)
    add_item(inv, "B200", "Bracket", 4, 2.5)
    remove_stock(inv, "A100", 20)
    print("\n".join(report(inv)))

--- notes
- **Validate, then mutate.** Every check happens before the first change, so the data never ends up half-updated. That's the same rule databases enforce with transactions.
- Leading-underscore helpers (`_require`, `_positive`) signal "internal to this module". They remove the duplicated checks shared by `remove_stock` and `restock`.
- `sorted(inv.items())` sorts by key (sku) because tuples compare their first element first.
- Floating-point money: `0.15 * 120` is `17.999999999999996`. Rounding at the end hides it here. Real billing code uses `decimal.Decimal` or integer cents.
- `item['name']` inside an f-string needs the other quote style (or Python 3.12+).

=== c13
title: Modules and the standard library
kind: read
level: 2
skills: import, __name__, packages, stdlib tour
summary: How imports work, why __name__ == "__main__", and the stdlib modules worth knowing first.

--- lesson
## import forms

```python
import math                    # math.sqrt(2)
from math import sqrt, pi      # sqrt(2)
import datetime as dt          # alias
from collections import Counter
```

Avoid `from module import *`: it hides where names come from.

A **module** is any `.py` file, and a **package** is a folder of modules (usually with `__init__.py`). Importing runs the module's top-level code **once** and caches it in `sys.modules`.

## `if __name__ == "__main__":`

When a file runs directly, `__name__` is `"__main__"`. When it's imported, `__name__` is the module's name. Put demo or CLI code under the guard so importing your module doesn't run it. The tests in this app import your code without `__main__`, which is why your demos don't run during tests.

## Batteries included: a first tour

| Module | Use it for |
|---|---|
| `math` | `sqrt`, `ceil`, `floor`, `gcd`, `isclose`, `inf` |
| `random` | `choice`, `shuffle`, `randint`, `sample`, `seed` |
| `datetime` | `date`, `datetime`, `timedelta`, parsing, formatting |
| `collections` | `Counter`, `defaultdict`, `deque`, `namedtuple` |
| `itertools` | `chain`, `groupby`, `combinations`, `permutations`, `product`, `islice` |
| `functools` | `cache`, `partial`, `reduce`, `wraps` |
| `pathlib` | file paths |
| `json`, `csv` | data formats |
| `re` | regular expressions |
| `statistics` | `mean`, `median`, `stdev` |
| `dataclasses` | quick classes for data |
| `typing` | type hints |

Third-party packages come from PyPI via `pip install name`. A virtual environment (`python -m venv .venv`) keeps each project's packages separate.

--- quiz
?! What does this print?
```python
import math
print(math.ceil(4.1), math.floor(-4.1))
```
- 5 -4
* 5 -5
- 4 -4
> `ceil` rounds up and `floor` rounds down, and down from -4.1 is -5.

? You run `python tools.py`. What is `__name__` inside tools.py?
- `"tools"`
* `"__main__"`
- `"tools.py"`
- `None`
> The file Python was asked to run is always `__main__`. It's `"tools"` only when imported.

?! What does this print?
```python
from itertools import combinations
print(len(list(combinations("abcd", 2))))
```
- 12
* 6
- 16
> Unordered pairs from 4 items: 4 × 3 / 2 = 6.

?! What does this print?
```python
import random
random.seed(1)
a = random.randint(1, 100)
random.seed(1)
b = random.randint(1, 100)
print(a == b)
```
* True
- False
- It's random
> Seeding makes the generator repeatable, which is great for tests.

? Why avoid `from os import *`?
- It's slower to run
* It dumps many unknown names into your module and can shadow your own
- It only works on Linux
- It imports the module twice
> Explicit imports document where each name came from.

=== c14
title: Dates and times
kind: practice
level: 3
skills: datetime, date, timedelta, strftime, strptime
returns: days_until, age_on, weekday_name, add_business_days
summary: Parse dates, do date math, and skip weekends.

--- lesson
```python
from datetime import date, datetime, timedelta

d = date.fromisoformat("2026-12-07")      # parse YYYY-MM-DD
d + timedelta(days=30)                     # date math
(date(2027, 1, 1) - d).days                # difference in days
d.weekday()                                # Monday=0 … Sunday=6
d.strftime("%A %d %B %Y")                  # 'Monday 07 December 2026'
datetime.strptime("07/12/26 14:30", "%d/%m/%y %H:%M")
```

Take "today" as a parameter instead of calling `date.today()` inside your function. The function becomes testable and repeatable.

--- task
All dates are `"YYYY-MM-DD"` strings.

1. `days_until(target, today)` returns whole days from today to target (negative if it's in the past).
2. `age_on(birthdate, on)` returns age in whole years on the date `on`. The birthday counts on its exact day.
3. `weekday_name(day)` returns e.g. `"Monday"`.
4. `add_business_days(start, n)` moves forward `n` weekdays (skipping Saturday and Sunday) and returns the new date as a string. `n = 0` returns `start` unchanged.
   - `add_business_days("2026-12-04", 1)` (a Friday) → `"2026-12-07"` (Monday)

--- starter
from datetime import date, timedelta


def days_until(target, today):
    pass


def age_on(birthdate, on):
    pass


def weekday_name(day):
    pass


def add_business_days(start, n):
    pass

--- tests
def test_days_until():
    """days_until() counts days, negative for the past"""
    expect(days_until("2026-12-25", "2026-12-07"), 18)
    expect(days_until("2026-12-01", "2026-12-07"), -6)
    expect(days_until("2027-03-01", "2027-02-28"), 1)

def test_age():
    """age_on() counts whole years"""
    expect(age_on("1990-12-08", "2026-12-07"), 35)
    expect(age_on("1990-12-07", "2026-12-07"), 36)
    expect(age_on("2000-02-29", "2026-02-28"), 25)

def test_weekday():
    """weekday_name() names the day"""
    expect(weekday_name("2026-12-07"), "Monday")
    expect(weekday_name("2026-12-13"), "Sunday")

def test_business_days():
    """add_business_days() skips weekends"""
    expect(add_business_days("2026-12-04", 1), "2026-12-07")
    expect(add_business_days("2026-12-07", 5), "2026-12-14")
    expect(add_business_days("2026-12-07", 0), "2026-12-07")
    expect(add_business_days("2026-12-10", 3), "2026-12-15")

--- hints
- `date.fromisoformat(s)` parses and `.isoformat()` formats back.
- Subtracting two dates gives a `timedelta`, and `.days` is its whole-day count.
- Age: `on.year - birth.year`, minus 1 if the birthday hasn't happened yet this year. Compare `(month, day)` tuples.
- `day.strftime("%A")`
- Step one day at a time and count only the days where `weekday() < 5`.

--- solution
from datetime import date, timedelta


def days_until(target, today):
    return (date.fromisoformat(target) - date.fromisoformat(today)).days


def age_on(birthdate, on):
    born, day = date.fromisoformat(birthdate), date.fromisoformat(on)
    before_birthday = (day.month, day.day) < (born.month, born.day)
    return day.year - born.year - before_birthday


def weekday_name(day):
    return date.fromisoformat(day).strftime("%A")


def add_business_days(start, n):
    day = date.fromisoformat(start)
    while n > 0:
        day += timedelta(days=1)
        if day.weekday() < 5:
            n -= 1
    return day.isoformat()

--- notes
- Comparing `(month, day)` tuples avoids nested `if` chains, and subtracting a `bool` works because `True == 1`.
- Leap-day birthdays: under this rule, someone born Feb 29 turns a year older on Mar 1 in non-leap years. Laws differ by country, so code like this deserves a comment.
- Real systems store times in UTC with timezones (`datetime.now(timezone.utc)`, `zoneinfo.ZoneInfo("America/Chicago")`) and convert only for display.

=== c15
title: Cipher kit
kind: build
level: 3
skills: str methods, dicts, modular arithmetic, ord/chr, scoring
returns: caesar, crack, transliterate
summary: Caesar encrypt/decrypt, crack it with a word list, and transliterate Russian Cyrillic.

--- task
**Part 1: `caesar(text, shift)`** shifts letters A–Z/a–z by `shift` places, wrapping around and keeping case. Everything else is unchanged. A negative shift decodes.
- `caesar("Hello, World!", 3)` → `"Khoor, Zruog!"`

**Part 2: `crack(ciphertext, wordlist)`** tries all 26 shifts and returns `(shift, plaintext)` for the shift whose decoded text contains the most words from `wordlist` (compare lowercase words with punctuation stripped). On a tie, the smallest shift wins.

**Part 3: `transliterate(text)`** converts Russian Cyrillic to Latin with the `RU` table in the starter:
- Uppercase letters map to the table value with its **first letter capitalized**: `Ж` → `Zh`, `Щ` → `Shch`.
- `ъ` and `ь` disappear (their table value is `""`).
- Characters not in the table (Latin, digits, punctuation) pass through unchanged.
- `transliterate("Привет, мир!")` → `"Privet, mir!"`

--- starter
RU = {
    "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "yo", "ж": "zh",
    "з": "z", "и": "i", "й": "y", "к": "k", "л": "l", "м": "m", "н": "n", "о": "o",
    "п": "p", "р": "r", "с": "s", "т": "t", "у": "u", "ф": "f", "х": "kh", "ц": "ts",
    "ч": "ch", "ш": "sh", "щ": "shch", "ъ": "", "ы": "y", "ь": "", "э": "e", "ю": "yu",
    "я": "ya",
}


def caesar(text, shift):
    pass


def crack(ciphertext, wordlist):
    pass


def transliterate(text):
    pass

--- tests
WORDS = {"the", "attack", "at", "dawn", "hello", "world", "is", "a"}

def test_caesar():
    """Part 1: caesar() shifts and keeps case"""
    expect(caesar("Hello, World!", 3), "Khoor, Zruog!")
    expect(caesar("xyz XYZ", 3), "abc ABC")

def test_caesar_decode():
    """Part 1: negative and large shifts"""
    expect(caesar("Khoor, Zruog!", -3), "Hello, World!")
    expect(caesar("abc", 29), "def")

def test_crack():
    """Part 2: crack() finds the shift"""
    secret = caesar("Attack at dawn!", 11)
    expect(crack(secret, WORDS), (11, "Attack at dawn!"))

def test_crack_identity():
    """Part 2: plain text cracks to shift 0"""
    expect(crack("hello world", WORDS), (0, "hello world"))

def test_transliterate():
    """Part 3: transliterate() basic words"""
    expect(transliterate("Привет, мир!"), "Privet, mir!")
    expect(transliterate("щука"), "shchuka")

def test_transliterate_case():
    """Part 3: capitals and soft signs"""
    expect(transliterate("Жёлтый Щит"), "Zhyoltyy Shchit")
    expect(transliterate("Объявление"), "Obyavlenie")
    expect(transliterate("Python 3.14 и Ёж"), "Python 3.14 i Yozh")

--- hints
- `ord("a")` is 97. For a lowercase letter: `chr((ord(ch) - ord("a") + shift) % 26 + ord("a"))`. Use `ord("A")` as the base for uppercase.
- `%` in Python always returns a non-negative result for a positive divisor, so negative shifts wrap correctly.
- `crack` decodes with `caesar(ciphertext, -shift)`. Score with `sum(w.strip(".,!?").lower() in wordlist for w in text.split())`.
- `max(range(26), key=score)` returns the first (smallest) best shift.
- For uppercase Cyrillic, look up `RU.get(ch.lower())` and `.capitalize()` the result.

--- solution
RU = {
    "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "yo", "ж": "zh",
    "з": "z", "и": "i", "й": "y", "к": "k", "л": "l", "м": "m", "н": "n", "о": "o",
    "п": "p", "р": "r", "с": "s", "т": "t", "у": "u", "ф": "f", "х": "kh", "ц": "ts",
    "ч": "ch", "ш": "sh", "щ": "shch", "ъ": "", "ы": "y", "ь": "", "э": "e", "ю": "yu",
    "я": "ya",
}


def _shift_char(ch, shift):
    for base in (ord("a"), ord("A")):
        if base <= ord(ch) < base + 26:
            return chr((ord(ch) - base + shift) % 26 + base)
    return ch


def caesar(text, shift):
    return "".join(_shift_char(ch, shift) for ch in text)


def crack(ciphertext, wordlist):
    """Try every shift; keep the one producing the most known words."""
    def score(shift):
        words = caesar(ciphertext, -shift).split()
        return sum(w.strip(".,!?;:").lower() in wordlist for w in words)

    best = max(range(26), key=score)
    return best, caesar(ciphertext, -best)


def transliterate(text):
    out = []
    for ch in text:
        latin = RU.get(ch.lower())
        if latin is None:
            out.append(ch)
        else:
            out.append(latin.capitalize() if ch.isupper() else latin)
    return "".join(out)

--- notes
- Checking ASCII ranges with `ord` (instead of `ch.isalpha()`) matters: `"é".isalpha()` is True, but it isn't in A–Z and must pass through.
- `max(range(26), key=score)` is brute force written as one search. Only 26 keys is why Caesar is a toy cipher; frequency analysis cracks it even without a word list.
- `RU.get(...)` returning `None` for missing characters is safer than `in` plus indexing, and the `""` values for ъ/ь are still found because `""` isn't `None`. That's why the check is `is None`, not `if not latin`.
- This table is a simplified BGN/PCGN-style scheme. Real transliteration standards differ on ё, й and ы.
