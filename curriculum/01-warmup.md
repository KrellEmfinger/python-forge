=== r01
title: Names, values and types
kind: read
level: 1
skills: variables, types, print, f-strings
summary: How Python names point at values, the core types, and formatting output with f-strings.

--- lesson
## Names point at values

A Python variable is a **name** attached to a value. It isn't a box that holds the value. `x = 5` creates the integer `5` and attaches the name `x` to it. Assigning again just moves the name to another value:

```python
x = 5
x = "five"      # same name, now a str. Python doesn't mind.
print(type(x))  # <class 'str'>
```

That's **dynamic typing**: values have types and names don't. `type(value)` tells you the type, and `isinstance(value, int)` checks it.

## The core types

| Type | Examples | Notes |
|---|---|---|
| `int` | `42`, `-7`, `1_000_000` | Whole numbers of any size. Underscores are only for readability. |
| `float` | `3.14`, `2.0`, `1e-3` | Decimals. `0.1 + 0.2` is `0.30000000000000004`. |
| `str` | `"hi"`, `'hi'`, `"""multi-line"""` | Text. Immutable. |
| `bool` | `True`, `False` | A subclass of int: `True + True == 2`. |
| `NoneType` | `None` | "No value". Functions without `return` give `None`. |

Convert between types with `int("42")`, `float("2.5")`, `str(99)` and `bool(x)`. `int("2.5")` raises `ValueError`, while `int(2.9)` truncates toward zero to `2`.

## Several names at once

```python
a, b = 1, 2        # tuple unpacking
a, b = b, a        # swap without a temp variable
x = y = 0          # both names point at the same 0
MAX_RETRIES = 3    # ALL_CAPS signals "treat as a constant" (convention only)
```

Names use `snake_case`. They can't start with a digit and can't be keywords like `class` or `for`.

## f-strings

Put `f` before a string and anything inside `{}` is evaluated:

```python
name, hours = "Ada", 7.5
print(f"{name} worked {hours} hours")
print(f"{hours:.2f}")     # 7.50   (2 decimal places)
print(f"{name:>6}|")      #    Ada|  (right-align in 6 chars)
print(f"{1234567:,}")     # 1,234,567
print(f"{hours=}")        # hours=7.5   (handy for debugging)
```

`print()` takes several values and separates them with a space. `sep=` and `end=` change that.

> Try any code block: press **Try it** to load it into the scratch editor and run it.

--- quiz
?! What does this print?
```python
x = 7
x = x / 2
print(type(x).__name__)
```
- int
* float
- str
> `/` always gives a float in Python 3, even for `8 / 2` (which is `4.0`). Use `//` for whole-number division.

?! What does this print?
```python
a, b = "left", "right"
a, b = b, a
print(a)
```
- left
* right
- ('right', 'left')
> The right side builds the tuple `("right", "left")` first, then unpacks it into `a` and `b`. That's the idiomatic swap.

?! What does this print?
```python
price = 3.14159
print(f"${price:.2f}")
```
- $3.14159
* $3.14
- $3.1
> `:.2f` means fixed-point with 2 decimals. The `$` outside the braces is literal text.

? Which of these is a valid variable name?
- `2nd_place`
- `class`
* `_total_2`
- `my-total`
> Names can start with a letter or `_` and contain digits after that. `class` is a keyword, and `-` is the minus operator.

?! What does this print?
```python
print(int(9.99), int("12") + 1)
```
- 10 13
* 9 13
- 9 121
> `int()` on a float truncates toward zero, and `int("12")` parses text into a number, so `+ 1` is arithmetic and not string joining.

?! What does this print?
```python
print("a", "b", "c", sep="-", end="!")
```
- a b c!
* a-b-c!
- a-b-c-!
> `sep` goes between values and `end` replaces the usual newline.

=== r02
title: Format and convert
kind: practice
level: 1
skills: f-strings, arithmetic, //, %, round
returns: describe, to_celsius, clock
summary: Three tiny functions that format text and convert units.

--- task
Write three functions. Each one must **return** its result, not print it.

1. `describe(name, age)` returns `"<name> is <age> years old."`
   - `describe("Ada", 36)` → `"Ada is 36 years old."`
2. `to_celsius(f)` converts Fahrenheit to Celsius with `(f - 32) * 5 / 9`, rounded to **1 decimal place**.
   - `to_celsius(212)` → `100.0`, `to_celsius(98.6)` → `37.0`
3. `clock(seconds)` turns a whole number of seconds into `"H:MM:SS"`. Minutes and seconds are always 2 digits, hours are not padded.
   - `clock(3725)` → `"1:02:05"`, `clock(59)` → `"0:00:59"`, `clock(36000)` → `"10:00:00"`

--- starter
def describe(name, age):
    pass


def to_celsius(f):
    pass


def clock(seconds):
    # Hint: divmod(a, b) gives (a // b, a % b) in one go.
    pass

--- tests
def test_describe():
    """describe() builds the sentence"""
    expect(describe("Ada", 36), "Ada is 36 years old.")
    expect(describe("Linus", 5), "Linus is 5 years old.")

def test_celsius_exact():
    """to_celsius() handles freezing and boiling"""
    expect(to_celsius(212), 100.0)
    expect(to_celsius(32), 0.0)

def test_celsius_rounds():
    """to_celsius() rounds to 1 decimal"""
    expect(to_celsius(98.6), 37.0)
    expect(to_celsius(70), 21.1)
    expect(to_celsius(-40), -40.0)

def test_clock():
    """clock() pads minutes and seconds"""
    expect(clock(3725), "1:02:05")
    expect(clock(59), "0:00:59")
    expect(clock(36000), "10:00:00")
    expect(clock(0), "0:00:00")

--- hints
- `f"{name} is {age} years old."` covers the first one.
- `round(value, 1)` rounds to one decimal place.
- `hours, rest = divmod(seconds, 3600)` and then `minutes, secs = divmod(rest, 60)`.
- `f"{minutes:02d}"` pads to 2 digits with zeros.

--- solution
def describe(name, age):
    return f"{name} is {age} years old."


def to_celsius(f):
    return round((f - 32) * 5 / 9, 1)


def clock(seconds):
    hours, rest = divmod(seconds, 3600)
    minutes, secs = divmod(rest, 60)
    return f"{hours}:{minutes:02d}:{secs:02d}"

--- notes
- `divmod` returns the quotient and the remainder together, so you skip writing `//` and `%` separately and can't mix them up.
- The `:02d` format spec means "integer, at least 2 wide, padded with zeros". It's cleaner than `str(m).zfill(2)` or `if m < 10: "0" + ...`.
- `round()` returns a float when given a digits argument. The tests compare against `37.0`, not `"37.0"`. Return values keep their real type; turn them into text only when displaying them.

=== r03
title: Numbers and strings up close
kind: read
level: 1
skills: operators, slicing, string methods
summary: Integer division, modulo and powers, indexing and slicing, and the string methods you'll use daily.

--- lesson
## Arithmetic operators

| Operator | Meaning | Example |
|---|---|---|
| `/` | true division (float) | `7 / 2 == 3.5` |
| `//` | floor division | `7 // 2 == 3`, `-7 // 2 == -4` |
| `%` | remainder (modulo) | `7 % 2 == 1` (great for "is even?") |
| `**` | power | `2 ** 10 == 1024` |

`round(2.5)` is `2` and `round(3.5)` is `4`. Python rounds halves to the **even** neighbor ("banker's rounding"), which avoids bias in sums. `abs()`, `min()`, `max()` and `sum()` are built in.

## Strings are sequences

```python
s = "Python"
s[0]      # 'P'      first character
s[-1]     # 'n'      negative counts from the end
s[1:4]    # 'yth'    start included, stop excluded
s[:2]     # 'Py'
s[::2]    # 'Pto'    every 2nd character
s[::-1]   # 'nohtyP' reversed
len(s)    # 6
```

Strings are **immutable**: `s[0] = "J"` is an error. Every method returns a *new* string:

```python
"  hi  ".strip()          # 'hi'
"Hello".lower()           # 'hello'
"a,b,c".split(",")        # ['a', 'b', 'c']
"-".join(["a", "b"])      # 'a-b'
"banana".replace("a", "o")# 'bonono'
"banana".count("a")       # 3
"banana".find("n")        # 2   (-1 if missing)
"py" in "python"          # True
"ab" * 3                  # 'ababab'
"42".isdigit()            # True
"Title Case".istitle()    # True
```

`split()` with no argument splits on any whitespace and drops empty pieces, which makes it the go-to for parsing words.

--- quiz
?! What does this print?
```python
print(17 // 5, 17 % 5)
```
* 3 2
- 3.4 2
- 3 3
> 17 = 5 × 3 + 2. `//` gives the 3 and `%` gives the 2.

?! What does this print?
```python
word = "keyboard"
print(word[3:6])
```
- ybo
* boa
- boar
> Index 3 is `b`, and the stop index 6 is excluded, so you get positions 3, 4 and 5.

?! What does this print?
```python
print("  Mixed Case  ".strip().lower().split())
```
- mixed case
* ['mixed', 'case']
- ['  mixed', 'case  ']
> The calls chain left to right: strip, then lowercase, then split on whitespace, which gives a list.

?! What does this print?
```python
print(round(2.5), round(3.5))
```
- 3 4
* 2 4
- 2 3
> Halves round to the nearest even number.

?! What does this print?
```python
s = "level"
print(s == s[::-1])
```
* True
- False
- level
> `s[::-1]` reverses the string. A string equal to its reverse is a palindrome.

?! What does this print?
```python
print("-".join("abc"))
```
- abc
* a-b-c
- -a-b-c-
> `join` puts the separator *between* items, and a string is a sequence of characters.

=== r04
title: String toolkit
kind: practice
level: 2
skills: slicing, string methods, loops, comprehensions
returns: initials, is_palindrome, mask
summary: Write initials(), is_palindrome() and mask() with string methods and slicing.

--- task
1. `initials(full_name)` returns uppercase initials, each followed by a dot.
   - `initials("grace brewster hopper")` → `"G.B.H."`
   - Extra spaces between words shouldn't matter: `initials("  alan   turing ")` → `"A.T."`
2. `is_palindrome(text)` returns `True` if the text reads the same backwards, **ignoring case, spaces and punctuation** (keep only letters and digits).
   - `is_palindrome("Never odd or even")` → `True`
   - `is_palindrome("A man, a plan, a canal: Panama!")` → `True`
   - `is_palindrome("Python")` → `False`
3. `mask(text, visible=4)` replaces every character except the last `visible` with `*`.
   - `mask("1234567890")` → `"******7890"`
   - `mask("secret", 2)` → `"****et"`
   - If the text is `visible` characters or shorter, return it unchanged.

--- starter
def initials(full_name):
    pass


def is_palindrome(text):
    pass


def mask(text, visible=4):
    pass

--- tests
def test_initials():
    """initials() of a three-part name"""
    expect(initials("grace brewster hopper"), "G.B.H.")

def test_initials_spacing():
    """initials() ignores extra spaces"""
    expect(initials("  alan   turing "), "A.T.")
    expect(initials("guido"), "G.")

def test_palindrome_true():
    """is_palindrome() ignores case, spaces and punctuation"""
    expect(is_palindrome("Never odd or even"), True)
    expect(is_palindrome("A man, a plan, a canal: Panama!"), True)
    expect(is_palindrome("12321"), True)

def test_palindrome_false():
    """is_palindrome() rejects non-palindromes"""
    expect(is_palindrome("Python"), False)
    expect(is_palindrome("ab"), False)

def test_mask_default():
    """mask() keeps the last 4 by default"""
    expect(mask("1234567890"), "******7890")

def test_mask_visible():
    """mask() honors visible= and short text"""
    expect(mask("secret", 2), "****et")
    expect(mask("abc"), "abc")
    expect(mask("abcd"), "abcd")

--- hints
- `full_name.split()` with no argument already handles extra spaces.
- `word[0].upper() + "."` for each word, then `"".join(...)`.
- `ch.isalnum()` is True for letters and digits. Build the cleaned string and compare it to its reverse `[::-1]`.
- For `mask`, `"*" * n` repeats a character, and `text[-visible:]` is the tail.

--- solution
def initials(full_name):
    return "".join(word[0].upper() + "." for word in full_name.split())


def is_palindrome(text):
    cleaned = [ch.lower() for ch in text if ch.isalnum()]
    return cleaned == cleaned[::-1]


def mask(text, visible=4):
    if len(text) <= visible:
        return text
    return "*" * (len(text) - visible) + text[-visible:]

--- notes
- `"".join(generator)` builds a string from pieces in one pass. It's the idiomatic alternative to `result += ...` in a loop.
- `is_palindrome` returns the comparison itself. Writing `if a == b: return True else: return False` is the same thing in four lines.
- Comparing lists works just like comparing strings, so the cleaned characters don't have to be joined back into a string.
- Watch the edge case in `mask`: `text[-0:]` is the *whole* string, because `-0 == 0`. Returning early for short text also covers `visible=0`.

=== r05
title: Decisions and loops
kind: read
level: 1
skills: if/elif/else, truthiness, for, while, break/continue
summary: Conditions, truthiness, and every loop shape you need, including the rarely-known loop else.

--- lesson
## if / elif / else

```python
if temp > 30:
    label = "hot"
elif temp > 15:
    label = "mild"
else:
    label = "cold"

label = "hot" if temp > 30 else "not hot"   # conditional expression
```

Comparisons chain: `0 <= x < 10` means `0 <= x and x < 10`.

## Truthiness

Every value is truthy or falsy. **Falsy** values: `False`, `None`, `0`, `0.0`, `""`, `[]`, `{}`, `set()`, `()`. Everything else is truthy. So `if items:` means "if the list isn't empty".

`and` / `or` **short-circuit** and return one of their operands, not necessarily a bool:

```python
name = user_input or "anonymous"   # fallback when user_input is ""
```

## for loops walk over anything iterable

```python
for ch in "abc": ...
for n in range(5): ...          # 0 1 2 3 4
for n in range(2, 10, 3): ...   # 2 5 8
for i, item in enumerate(["a", "b"]): ...   # (0,'a'), (1,'b')
```

## while loops repeat until a condition fails

```python
n = 10
while n > 1:
    n = n // 2
```

## break, continue, and loop-else

`break` leaves the loop and `continue` skips to the next pass. A loop's `else` block runs only if the loop finished **without** `break`, which is perfect for searches:

```python
for n in numbers:
    if n < 0:
        print("found a negative")
        break
else:
    print("no negatives")
```

--- quiz
?! What does this print?
```python
for n in range(1, 10, 4):
    print(n, end=" ")
```
- 1 4 7
* 1 5 9
- 1 5 9 13
> Start at 1 and step 4 while staying below 10: 1, 5, 9.

?! What does this print?
```python
name = ""
print(name or "anonymous")
```
- (an empty line)
* anonymous
- False
> `""` is falsy, so `or` returns its right-hand operand.

?! What does this print?
```python
for n in [3, 5, 7]:
    if n % 2 == 0:
        break
else:
    print("all odd")
```
* all odd
- nothing
- 3 5 7
> No `break` happened, so the loop's `else` block runs.

?! What does this print?
```python
total = 0
for n in range(6):
    if n % 3 == 0:
        continue
    total += n
print(total)
```
- 15
* 12
- 9
> 0 and 3 are skipped: 1 + 2 + 4 + 5 = 12.

? Which value is **truthy**?
- `0.0`
- `[]`
* `"False"`
- `None`
> Any non-empty string is truthy, including the text "False".

=== r06
title: Loop drills
kind: practice
level: 2
skills: for, while, %, conditionals, None
returns: fizzbuzz, count_vowels, first_negative, collatz_steps
summary: FizzBuzz plus three classic loop shapes: counting, searching, and repeat-until.

--- task
1. `fizzbuzz(n)` returns a **list of strings** for 1 to `n`: `"Fizz"` for multiples of 3, `"Buzz"` for multiples of 5, `"FizzBuzz"` for both, otherwise the number as text.
   - `fizzbuzz(5)` → `["1", "2", "Fizz", "4", "Buzz"]`
2. `count_vowels(text)` counts a, e, i, o, u in upper or lower case.
3. `first_negative(nums)` returns the first negative number, or `None` if there isn't one.
4. `collatz_steps(n)` counts the steps to reach 1: if `n` is even halve it, otherwise do `3n + 1`.
   - `collatz_steps(6)` → `8` (6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1)
   - `collatz_steps(1)` → `0`

--- starter
def fizzbuzz(n):
    pass


def count_vowels(text):
    pass


def first_negative(nums):
    pass


def collatz_steps(n):
    pass

--- tests
def test_fizzbuzz_small():
    """fizzbuzz(5)"""
    expect(fizzbuzz(5), ["1", "2", "Fizz", "4", "Buzz"])

def test_fizzbuzz_15():
    """fizzbuzz() handles multiples of 15"""
    result = fizzbuzz(15)
    expect(len(result), 15, "length")
    expect(result[14], "FizzBuzz", "item 15")
    expect(result[9], "Buzz", "item 10")

def test_vowels():
    """count_vowels() is case-insensitive"""
    expect(count_vowels("Hello World"), 3)
    expect(count_vowels("AEIOU aeiou"), 10)
    expect(count_vowels("rhythm"), 0)

def test_first_negative():
    """first_negative() finds the first one"""
    expect(first_negative([4, 0, -2, -9]), -2)

def test_first_negative_none():
    """first_negative() returns None when there is none"""
    expect(first_negative([1, 2, 3]), None)
    expect(first_negative([]), None)

def test_collatz():
    """collatz_steps() counts steps to 1"""
    expect(collatz_steps(6), 8)
    expect(collatz_steps(1), 0)
    expect(collatz_steps(27), 111)

--- hints
- Check `n % 15 == 0` (or both 3 and 5) **first**, or `"Fizz"` wins too early.
- `str(i)` converts the number. Append to a list and return it.
- `ch.lower() in "aeiou"` checks one character.
- In `first_negative`, `return` inside the loop stops right away. After the loop, return `None`.
- `while n != 1:` with a step counter.

--- solution
def fizzbuzz(n):
    result = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            result.append("FizzBuzz")
        elif i % 3 == 0:
            result.append("Fizz")
        elif i % 5 == 0:
            result.append("Buzz")
        else:
            result.append(str(i))
    return result


def count_vowels(text):
    return sum(1 for ch in text.lower() if ch in "aeiou")


def first_negative(nums):
    for n in nums:
        if n < 0:
            return n
    return None


def collatz_steps(n):
    steps = 0
    while n != 1:
        n = n // 2 if n % 2 == 0 else 3 * n + 1
        steps += 1
    return steps

--- notes
- Order matters in `if/elif` chains: test the most specific case (15) first.
- `sum(1 for ...)` counts matches without a manual counter. `sum(ch in "aeiou" for ch in ...)` works too because `True` counts as 1.
- Returning from inside a loop is the cleanest "find first" pattern. The explicit `return None` at the end documents the not-found case, even though Python would return `None` anyway.
- The conditional expression `a if cond else b` keeps the Collatz step on one line. Use it for short choices between two values.

=== r07
title: Lists, tuples, dicts and sets
kind: read
level: 1
skills: list, tuple, dict, set, mutability, aliasing
summary: The four built-in collections, what's mutable, and the aliasing trap.

--- lesson
## list: ordered, mutable

```python
nums = [3, 1, 2]
nums.append(4)        # [3, 1, 2, 4]
nums.extend([5, 6])   # add many
nums.insert(0, 9)     # put 9 at index 0
nums.pop()            # removes and returns the last item
nums.remove(9)        # removes first matching value (ValueError if missing)
nums.sort()           # sorts IN PLACE, returns None
ordered = sorted(nums)  # new sorted list, original untouched
```

## tuple: ordered, immutable

`point = (3, 4)`. Use tuples for fixed groups of values. They can be dict keys and they unpack neatly: `x, y = point`. A one-item tuple needs a comma: `(5,)`.

## dict: key to value

```python
ages = {"ada": 36, "alan": 41}
ages["grace"] = 85          # add or update
ages.get("bob")             # None instead of KeyError
ages.get("bob", 0)          # default
"ada" in ages               # checks keys
for name, age in ages.items(): ...
```

Dicts keep insertion order. Keys must be hashable (str, int, tuple, but not list).

## set: unique, unordered

```python
tags = {"py", "web", "py"}   # {'py', 'web'}
a | b    # union       a & b   # intersection
a - b    # difference  x in a  # very fast membership test
```

`{}` is an empty **dict**. Use `set()` for an empty set.

## Aliasing: two names, one object

```python
a = [1, 2]
b = a          # NOT a copy
b.append(3)
print(a)       # [1, 2, 3]
c = a.copy()   # or list(a) or a[:] for a real (shallow) copy
```

--- quiz
?! What does this print?
```python
a = [1, 2, 3]
b = a
b.append(4)
print(len(a))
```
- 3
* 4
- Error
> `b = a` makes both names refer to the same list.

?! What does this print?
```python
nums = [3, 1, 2]
result = nums.sort()
print(result)
```
- [1, 2, 3]
* None
- [3, 1, 2]
> `.sort()` sorts in place and returns `None`. Use `sorted(nums)` when you want the new list as a value.

?! What does this print?
```python
stock = {"apples": 3}
print(stock.get("pears", 0) + stock["apples"])
```
* 3
- KeyError
- None
> `.get` with a default never raises: `0 + 3`.

?! What does this print?
```python
print(len({"a", "b", "a", "c", "b"}))
```
- 5
* 3
- 2
> Sets keep one copy of each value.

? Which can be used as a dictionary key?
- `[1, 2]`
* `(1, 2)`
- `{1, 2}`
- `{"x": 1}`
> Keys must be hashable. Tuples of hashable values are hashable, and lists, sets and dicts aren't.

=== r08
title: Collection drills
kind: practice
level: 2
skills: dict, set, list, loops
returns: tally, unique_in_order, invert, common_items
summary: Count, de-duplicate, invert and intersect with the built-in collections.

--- task
1. `tally(words)` returns a dict mapping each word to how many times it appears.
   - `tally(["a", "b", "a"])` → `{"a": 2, "b": 1}`
2. `unique_in_order(items)` returns a list with duplicates removed, **keeping the first occurrence order**.
   - `unique_in_order([3, 1, 3, 2, 1])` → `[3, 1, 2]`
3. `invert(d)` maps each value to a **list of keys** that had it, in the order the keys appear.
   - `invert({"a": 1, "b": 2, "c": 1})` → `{1: ["a", "c"], 2: ["b"]}`
4. `common_items(a, b)` returns a **sorted list** of the items found in both lists, without duplicates.
   - `common_items([3, 1, 2, 2], [2, 3, 4])` → `[2, 3]`

Don't import anything for this one. Practice the plain dict, set and list moves.

--- starter
def tally(words):
    pass


def unique_in_order(items):
    pass


def invert(d):
    pass


def common_items(a, b):
    pass

--- tests
def test_tally():
    """tally() counts each word"""
    expect(tally(["a", "b", "a"]), {"a": 2, "b": 1})
    expect(tally([]), {})

def test_unique():
    """unique_in_order() keeps first occurrences"""
    expect(unique_in_order([3, 1, 3, 2, 1]), [3, 1, 2])
    expect(unique_in_order("mississippi"), ["m", "i", "s", "p"])

def test_invert():
    """invert() groups keys by value"""
    expect(invert({"a": 1, "b": 2, "c": 1}), {1: ["a", "c"], 2: ["b"]})

def test_common():
    """common_items() returns sorted shared items"""
    expect(common_items([3, 1, 2, 2], [2, 3, 4]), [2, 3])
    expect(common_items([1], [2]), [])

def test_no_imports():
    """solved without imports"""
    check(not uses("Import", "ImportFrom"), "Try this one without importing anything.")

--- hints
- `counts[word] = counts.get(word, 0) + 1`
- Keep a `seen` set next to the result list. Sets make `in` checks fast.
- `result.setdefault(value, []).append(key)` creates the list the first time.
- `set(a) & set(b)` is the intersection, then `sorted(...)`.

--- solution
def tally(words):
    counts = {}
    for word in words:
        counts[word] = counts.get(word, 0) + 1
    return counts


def unique_in_order(items):
    seen = set()
    result = []
    for item in items:
        if item not in seen:
            seen.add(item)
            result.append(item)
    return result


def invert(d):
    result = {}
    for key, value in d.items():
        result.setdefault(value, []).append(key)
    return result


def common_items(a, b):
    return sorted(set(a) & set(b))

--- notes
- `dict.get(key, 0) + 1` is the classic counting idiom. Later you'll meet `collections.Counter`, which does it in one call.
- `unique_in_order` pairs a set (fast "have I seen it?") with a list (keeps the order). `list(dict.fromkeys(items))` is a clever one-liner for the same result, because dict keys are unique and ordered.
- `setdefault` returns the existing list or inserts and returns a new one, so there's no need for an `if key not in result` branch.
- Set operators read like math: `&` intersection, `|` union, `-` difference.

=== r09
title: Functions in depth
kind: read
level: 2
skills: parameters, defaults, *args, **kwargs, scope, return
summary: Return vs print, default and keyword arguments, *args/**kwargs, scope, and the mutable default trap.

--- lesson
## return hands a value back

`print` shows text to a human and `return` gives a value to the caller. A function without `return` returns `None`, so `x = print("hi")` leaves `x` as `None`.

## Parameters

```python
def greet(name, greeting="Hello", *, shout=False):
    text = f"{greeting}, {name}!"
    return text.upper() if shout else text

greet("Ada")                      # positional
greet("Ada", greeting="Hi")       # keyword argument
greet("Ada", shout=True)          # after *, shout must be passed by keyword
```

## *args and **kwargs collect extras

```python
def total(*nums):            # nums is a tuple
    return sum(nums)

def tag(name, **attrs):      # attrs is a dict
    return f"<{name} " + " ".join(f'{k}="{v}"' for k, v in attrs.items()) + ">"

values = [1, 2, 3]
total(*values)               # * unpacks a list into arguments
```

## Scope: LEGB

Python looks names up in **L**ocal, then **E**nclosing function, then **G**lobal (module), then **B**uiltins. Assigning to a name inside a function makes it local, unless you declare it `global` (rarely a good idea).

## The mutable default trap

Default values are evaluated **once**, when `def` runs:

```python
def add_item(item, bag=[]):    # one list shared by every call!
    bag.append(item)
    return bag

add_item("a")   # ['a']
add_item("b")   # ['a', 'b']  surprise
```

Fix it with `bag=None` and `if bag is None: bag = []`.

## Functions are values

You can pass functions around: `sorted(words, key=len)`, `map(str.upper, words)`. A `lambda x: x * 2` is a tiny unnamed function for these spots.

--- quiz
?! What does this print?
```python
def double(x):
    print(x * 2)

result = double(4)
print(result)
```
- 8\n8
* 8\nNone
- None\n8
> `double` prints 8 and then returns `None`, which is printed next.

?! What does this print?
```python
def add_item(item, bag=[]):
    bag.append(item)
    return bag

add_item("a")
print(add_item("b"))
```
- ['b']
* ['a', 'b']
- ['a']
> Both calls share the single default list created when `def` ran.

?! What does this print?
```python
def total(*nums):
    return sum(nums)

print(total(*[1, 2], 3))
```
* 6
- [1, 2, 3]
- TypeError
> `*[1, 2]` spreads the list into positional arguments, so `total(1, 2, 3)`.

?! What does this print?
```python
x = "global"
def show():
    x = "local"
    return x
show()
print(x)
```
- local
* global
- None
> The assignment inside `show` creates a separate local `x`. The global is untouched.

?! What does this print?
```python
print(sorted(["pear", "fig", "banana"], key=len))
```
- ['banana', 'fig', 'pear']
* ['fig', 'pear', 'banana']
- ['pear', 'fig', 'banana']
> `key=len` sorts by length: 3, 4, 6.

=== r10
title: Gradebook
kind: build
level: 2
skills: functions, dicts, sorting, exceptions, f-strings
returns: average, letter, report, class_stats
summary: Your first multi-part build: averages, letter grades, a sorted report and class stats.

--- task
A gradebook is a dict mapping a student's name to a list of scores, for example `{"ada": [95, 88], "alan": [72]}`.

**Part 1: `average(scores)`** returns the mean rounded to 1 decimal place. Raise `ValueError` for an empty list.

**Part 2: `letter(avg)`** returns `"A"` for 90 and up, `"B"` for 80 and up, `"C"` for 70 and up, `"D"` for 60 and up, otherwise `"F"`.

**Part 3: `report(book)`** returns a list of lines, best average first and ties broken by name A→Z:
- `"ada: 91.5 (A)"` for students with scores
- students with **no scores** go last, as `"bob: no scores"`, in name order

**Part 4: `class_stats(book)`** returns `{"best": name, "worst": name, "mean": m}` using only students with scores. `mean` is the average of their averages, rounded to 1 decimal. Raise `ValueError` if nobody has scores.

--- starter
def average(scores):
    pass


def letter(avg):
    pass


def report(book):
    pass


def class_stats(book):
    pass


if __name__ == "__main__":
    book = {"ada": [95, 88], "alan": [72, 81, 77], "grace": [99], "bob": []}
    for line in report(book):
        print(line)
    print(class_stats(book))

--- tests
BOOK = {"ada": [95, 88], "alan": [72, 81, 77], "grace": [99], "bob": [], "cleo": [91.5]}

def test_average():
    """Part 1: average() rounds to 1 decimal"""
    expect(average([95, 88]), 91.5)
    expect(average([72, 81, 77]), 76.7)

def test_average_empty():
    """Part 1: average([]) raises ValueError"""
    expect_raises(ValueError, average, [])

def test_letter_bands():
    """Part 2: letter() bands"""
    expect([letter(x) for x in (95, 90, 89.9, 80, 75, 60, 59.9)], ["A", "A", "B", "B", "C", "D", "F"])

def test_report_order():
    """Part 3: report() sorts by average, then name"""
    expect(report(BOOK), ["grace: 99.0 (A)", "ada: 91.5 (A)", "cleo: 91.5 (A)", "alan: 76.7 (C)", "bob: no scores"])

def test_report_empty_last():
    """Part 3: students without scores come last, by name"""
    expect(report({"zed": [], "amy": [], "kim": [50]}), ["kim: 50.0 (F)", "amy: no scores", "zed: no scores"])

def test_class_stats():
    """Part 4: class_stats() best, worst and mean"""
    expect(class_stats(BOOK), {"best": "grace", "worst": "alan", "mean": 89.7})

def test_class_stats_empty():
    """Part 4: class_stats() with no scores raises ValueError"""
    expect_raises(ValueError, class_stats, {"bob": []})

def test_main_guard():
    """the demo only runs as a program"""
    check("__main__" in source, "Keep the `if __name__ == \"__main__\":` demo block.")

--- hints
- `raise ValueError("no scores")` when `not scores`.
- Check the letter bands from highest to lowest and return as soon as one matches.
- Sort with a key tuple: `sorted(graded, key=lambda pair: (-pair[1], pair[0]))`. The minus sign flips the average to descending while names stay A→Z.
- Build two lists first: `(name, avg)` pairs for students with scores, and names of students without.
- `max(averages, key=averages.get)` finds the best name in a dict of name → average.

--- solution
def average(scores):
    """Mean of scores rounded to 1 decimal; ValueError if empty."""
    if not scores:
        raise ValueError("cannot average an empty list")
    return round(sum(scores) / len(scores), 1)


def letter(avg):
    for cutoff, grade in ((90, "A"), (80, "B"), (70, "C"), (60, "D")):
        if avg >= cutoff:
            return grade
    return "F"


def report(book):
    """Lines like 'ada: 91.5 (A)', best first; students without scores last."""
    graded = [(name, average(scores)) for name, scores in book.items() if scores]
    graded.sort(key=lambda pair: (-pair[1], pair[0]))
    lines = [f"{name}: {avg:.1f} ({letter(avg)})" for name, avg in graded]
    lines += [f"{name}: no scores" for name in sorted(book) if not book[name]]
    return lines


def class_stats(book):
    """Best and worst student and the mean of their averages."""
    averages = {name: average(scores) for name, scores in book.items() if scores}
    if not averages:
        raise ValueError("no student has scores")
    return {
        "best": max(averages, key=averages.get),
        "worst": min(averages, key=averages.get),
        "mean": round(sum(averages.values()) / len(averages), 1),
    }


if __name__ == "__main__":
    book = {"ada": [95, 88], "alan": [72, 81, 77], "grace": [99], "bob": []}
    for line in report(book):
        print(line)
    print(class_stats(book))

--- notes
- **A table instead of an if-chain**: `letter` loops over `(cutoff, grade)` pairs. Adding an "A+" band means editing data, not logic.
- **Sort keys as tuples**: Python compares tuples item by item, so `(-avg, name)` gives "highest average, then alphabetical" in one sort. Negating a number is the classic trick for mixing directions.
- **Reuse your own functions**: `report` and `class_stats` call `average` and `letter` instead of redoing the math. One source of truth means one place to fix bugs.
- `max(d, key=d.get)` returns the *key* with the largest value, and it's worth remembering.
- `{avg:.1f}` formats `99` as `99.0`, so every line looks consistent even though `average` returns a float either way.
- The `if __name__ == "__main__":` block runs your demo when you press **Run** but not when the tests import your code. You'll see why in Core Python.
