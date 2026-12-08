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
Write **three functions** in the editor. Each one must hand its answer back with `return`. Don't just `print` it, because the tests call your functions and check what comes back.

**1. `describe(name, age)`**
- **Takes:** `name`, some text like `"Ada"`, and `age`, a whole number like `36`.
- **Returns:** a sentence (a string) in exactly this shape: `"<name> is <age> years old."`, including the period at the end.
- **Example:** `describe("Ada", 36)` returns `"Ada is 36 years old."`

**2. `to_celsius(f)`**
- **Takes:** `f`, a temperature in degrees Fahrenheit (any number, like `212` or `98.6`).
- **Does:** converts it to Celsius with the formula `(f - 32) * 5 / 9`.
- **Returns:** that Celsius value **rounded to 1 decimal place**.
- **Examples:** `to_celsius(212)` returns `100.0`, `to_celsius(98.6)` returns `37.0`, `to_celsius(70)` returns `21.1`.

**3. `clock(seconds)`**
- **Takes:** `seconds`, a whole number of seconds (0 or more).
- **Returns:** a string shaped like `"H:MM:SS"` (hours, minutes, seconds). Minutes and seconds always use **2 digits** (`05`, not `5`); hours are written as they are.
- **Examples:** `clock(3725)` returns `"1:02:05"` (1 hour, 2 minutes, 5 seconds), `clock(59)` returns `"0:00:59"`, `clock(36000)` returns `"10:00:00"`.

Press **Run** to try your code, and **Check** to run the tests.

--- toolbox
### Rounding: `round(number, digits)`
`round()` gives back the number rounded to `digits` decimal places. Leave out `digits` to round to a whole number.

```python
print(round(3.14159, 2))   # 3.14
print(round(21.1111, 1))   # 21.1
print(round(7.8))          # 8
```

### Whole division `//` and remainder `%`
`a // b` divides and throws away anything after the decimal point. `a % b` gives the amount left over.

```python
print(125 // 60)   # 2   two full minutes fit in 125 seconds
print(125 % 60)    # 5   and 5 seconds are left over
```

### Both at once: `divmod(a, b)`
`divmod()` returns the pair `(a // b, a % b)`. Write two names on the left of `=` to catch both values.

```python
minutes, secs = divmod(125, 60)
print(minutes, secs)   # 2 5
```

### Padding a number with zeros in an f-string
Inside the `{ }` of an f-string, `:02d` means "show this whole number at least 2 characters wide, filling with zeros on the left".

```python
n = 7
print(f"{n:02d}")    # 07
print(f"{12:02d}")   # 12  (already 2 digits, so unchanged)
```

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
### describe
- An f-string is a string with `f` in front. Anything inside `{ }` is replaced by that variable's value: `f"Hello {name}"` becomes `"Hello Ada"` when `name` is `"Ada"`.
- You need two variables in the sentence: `f"{name} ... {age} ..."`. Fill in the words between them so it reads exactly "Ada is 36 years old.", period included.
- Put `return` in front of your f-string. A function that only prints gives the tests `None`, so they'd fail even if the text looks right.
### to_celsius
- Start by calculating the plain Celsius value with the formula and saving it in a variable: `celsius = (f - 32) * 5 / 9`.
- Try `print(to_celsius(98.6))` with just that much returned: you'll see `36.99999999999999`. Computers can't store most decimals exactly, which is why the task asks you to round.
- Use `round(value, digits)` from the Toolbox. You want to keep 1 decimal place, so `round(celsius, ___)` with the right number in the blank, then `return` it.
### clock
- Break the problem in two. First: how many whole hours fit in `seconds`, and how many seconds are left after taking those hours away? (1 hour = 3600 seconds.)
- `hours, rest = divmod(seconds, 3600)` answers both questions at once. For 3725 that gives `hours = 1` and `rest = 125`.
- Now split `rest` the same way, using 60 because a minute is 60 seconds: `minutes, secs = divmod(rest, ___)`.
- Build the text with an f-string and pad the last two numbers: `f"{hours}:{minutes:02d}:{_____}"`. Fill in the last part the same way as the minutes, then `return` it.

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
Write **three functions**. Each one must `return` its answer.

**1. `initials(full_name)`**
- **Takes:** a person's full name as text, like `"grace brewster hopper"`. There may be extra spaces before, after or between the words.
- **Returns:** the first letter of each word, **uppercased**, each followed by a dot, all joined with no spaces.
- **Examples:** `initials("grace brewster hopper")` returns `"G.B.H."`, `initials("  alan   turing ")` returns `"A.T."`, `initials("guido")` returns `"G."`

**2. `is_palindrome(text)`**
- **Takes:** any text.
- **Does:** ignores everything that isn't a letter or a digit (spaces, commas, `!` …) and ignores upper/lower case.
- **Returns:** `True` if what's left reads the same forwards and backwards, otherwise `False`.
- **Examples:** `is_palindrome("Never odd or even")` returns `True`, `is_palindrome("A man, a plan, a canal: Panama!")` returns `True`, `is_palindrome("Python")` returns `False`.

**3. `mask(text, visible=4)`**
- **Takes:** some text, and `visible`, how many characters to leave showing at the end. If the caller doesn't pass `visible`, it's 4.
- **Returns:** the text with every character **except the last `visible` ones** replaced by `*`.
- **If** the text is `visible` characters long or shorter, return it unchanged.
- **If** `visible` is `0`, every character becomes `*`: `mask("abc", 0)` returns `"***"`.
- **Examples:** `mask("1234567890")` returns `"******7890"`, `mask("secret", 2)` returns `"****et"`, `mask("abc")` returns `"abc"`.

--- toolbox
### Uppercase one letter: `.upper()`
Every string has `.upper()` and `.lower()`. They return a new string and leave the original as it was.

```python
word = "grace"
print(word[0])           # g
print(word[0].upper())   # G
```

### Building a string from pieces
Make an empty list, `.append()` each piece to it in a loop, then glue the pieces together with `"".join(...)`. The text before `.join` goes **between** the pieces, and `""` means nothing goes between them.

```python
pieces = []
for word in ["red", "green"]:
    pieces.append(word[0] + "!")
print("".join(pieces))    # r!g!
```

### Letter or digit? `.isalnum()`
`ch.isalnum()` is `True` when `ch` is a letter or a digit, and `False` for spaces and punctuation.

```python
print("a".isalnum(), "7".isalnum(), " ".isalnum(), ",".isalnum())   # True True False False
```

### The last few characters: `text[-n:]`
A negative start in a slice counts from the end, so `text[-3:]` is the last three characters. `"*" * 5` repeats a string.

```python
code = "ABCDEFG"
print(code[-3:])    # EFG
print("*" * 4)      # ****
```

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

def test_mask_zero():
    """mask() with visible=0 hides everything"""
    expect(mask("abc", 0), "***")
    expect(mask("", 0), "")

def test_mask_visible():
    """mask() honors visible= and short text"""
    expect(mask("secret", 2), "****et")
    expect(mask("abc"), "abc")
    expect(mask("abcd"), "abcd")

--- hints
### initials
- `full_name.split()` (with nothing inside the brackets) breaks the name into a list of words and ignores any extra spaces.
- For each word you need its first letter (`word[0]`), made uppercase, with a `"."` stuck on the end.
- Collect those small pieces in a list inside a `for word in full_name.split():` loop, then `return "".join(pieces)`.
### is_palindrome
- Split the job in two. First build a "cleaned" version of the text, then compare it with its reverse.
- To clean: loop over each character `ch` in `text`, and keep only the ones where `ch.isalnum()` is `True`, lowercased with `ch.lower()`.
- Join the kept characters into one string, `cleaned`. A reversed copy is `cleaned[::-1]` (slice with step -1).
- You can `return cleaned == cleaned[::-1]` directly. The comparison is already `True` or `False`, so no `if` is needed.
### mask
- Handle the short case first: `if len(text) <= visible:` then `return text`.
- The answer is two parts glued together: some stars, then the visible tail.
- How many stars? Everything except the visible part: `len(text) - visible`. So the stars are `"*" * (len(text) - visible)`.
- The tail is everything after the stars. Slice it from the position where the stars end: `cut = len(text) - visible`, then the tail is `text[cut:]`. Return the stars `+` the tail.
- Careful: `text[-visible:]` looks like it does the same job, but when `visible` is 0, `-0` is just `0`, so `text[-0:]` is the **whole** text. Slicing from `cut` avoids that trap.

--- solution
def initials(full_name):
    return "".join(word[0].upper() + "." for word in full_name.split())


def is_palindrome(text):
    cleaned = [ch.lower() for ch in text if ch.isalnum()]
    return cleaned == cleaned[::-1]


def mask(text, visible=4):
    if len(text) <= visible:
        return text
    cut = len(text) - visible
    return "*" * cut + text[cut:]

--- notes
- `"".join(generator)` builds a string from pieces in one pass. It's the idiomatic alternative to `result += ...` in a loop.
- `is_palindrome` returns the comparison itself. Writing `if a == b: return True else: return False` is the same thing in four lines.
- Comparing lists works just like comparing strings, so the cleaned characters don't have to be joined back into a string.
- Watch the edge case in `mask`: `text[-visible:]` seems natural, but with `visible=0` it's `text[-0:]`, and since `-0 == 0` that's the *whole* string, so `mask("abc", 0)` would give `"***abc"`. Slicing from a positive position (`text[cut:]`) gives the right tail for every `visible`.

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
Write **four functions**. Each one must `return` its answer.

**1. `fizzbuzz(n)`**
- **Takes:** a whole number `n` (1 or more).
- **Returns:** a **list of strings**, one for each number from 1 up to and including `n`:
  - `"FizzBuzz"` if the number divides evenly by both 3 and 5
  - `"Fizz"` if it divides evenly by 3
  - `"Buzz"` if it divides evenly by 5
  - otherwise the number itself as text, like `"4"`
- **Example:** `fizzbuzz(5)` returns `["1", "2", "Fizz", "4", "Buzz"]`

**2. `count_vowels(text)`**
- **Returns:** how many of the letters a, e, i, o, u are in `text`, counting upper and lower case.
- **Examples:** `count_vowels("Hello World")` returns `3`, `count_vowels("rhythm")` returns `0`.

**3. `first_negative(nums)`**
- **Takes:** a list of numbers.
- **Returns:** the **first** number in the list that is below zero, or `None` if there isn't one (including for an empty list).
- **Examples:** `first_negative([4, 0, -2, -9])` returns `-2`, `first_negative([1, 2, 3])` returns `None`.

**4. `collatz_steps(n)`**
- **Takes:** a whole number `n` (1 or more).
- **Does:** repeats this rule until `n` becomes 1: if `n` is even, halve it; if it's odd, change it to `3 * n + 1`.
- **Returns:** how many times the rule was applied.
- **Examples:** `collatz_steps(6)` returns `8` (6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1), `collatz_steps(1)` returns `0`.

--- toolbox
### Making a list as you go
`[]` is an empty list. `.append(x)` adds `x` to the end of it. You'll see lists in full in the next lesson; this is all you need for now.

```python
result = []
result.append("a")
result.append("b")
print(result)   # ['a', 'b']
```

### "Divides evenly" means remainder 0
`n % 3` is the remainder after dividing by 3. If it's `0`, then `n` divides evenly by 3. Even numbers are the ones where `n % 2 == 0`.

```python
print(9 % 3 == 0, 10 % 3 == 0)   # True False
```

### Counting to n, including n
`range(1, n + 1)` gives 1, 2, …, n. The stop number is never included, hence the `+ 1`.

```python
print(list(range(1, 4)))   # [1, 2, 3]
```

### Number to text: `str()`
`str(4)` turns the number 4 into the text `"4"`.

### Is a character in a group? `in`
`ch in "aeiou"` is `True` when `ch` is one of those letters.

```python
print("e" in "aeiou", "z" in "aeiou")   # True False
```

### `None` means "nothing found"
`None` is Python's "no value". Returning it is the usual way to say "I looked and there wasn't one".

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
### fizzbuzz
- Start with `result = []`, loop `for i in range(1, n + 1):`, append one string per number, and `return result` after the loop.
- Inside the loop, use an `if` / `elif` / `elif` / `else` chain. The order matters: a number like 15 divides by 3 **and** by 5, so which check has to come first?
- Check "both" first: `if i % 3 == 0 and i % 5 == 0:` then `result.append("FizzBuzz")`. Then `elif i % 3 == 0:` for "Fizz", then 5 for "Buzz".
- In the final `else:`, append `str(i)`. The list must hold strings, not numbers.
### count_vowels
- Make a counter, `count = 0`, and loop over each character in the text.
- To handle capitals, lowercase the text first, `text.lower()`, so that "A" and "a" look the same.
- Inside the loop: `if ch in "aeiou":` then `count += 1`. After the loop, `return count`.
### first_negative
- Loop over the numbers with `for n in nums:`.
- The moment you find one that's `< 0`, you're done: `return n` right there inside the loop. `return` ends the function immediately.
- If the loop finishes without returning, nothing was negative, so after the loop put `return None`.
### collatz_steps
- You don't know in advance how many steps there are, so use a `while` loop that keeps going while `n != 1`.
- Keep a counter `steps = 0` before the loop and add 1 every time you apply the rule.
- Inside the loop: `if n % 2 == 0:` then `n = n // 2`, `else:` then `n = 3 * n + 1`. Use `//` so `n` stays a whole number.
- After the loop ends (so `n` is now 1), `return steps`.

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

=== r06a
title: Loop patterns
kind: practice
level: 2
skills: for, while, accumulators, best-so-far, early return, two pointers
returns: running_max, longest_run, first_repeat, count_down_by, is_palindrome_2ptr
summary: Five loop shapes you'll use forever: best-so-far, counting runs, find-first, while-countdown and two pointers.

--- lesson
Most loops you'll ever write are one of a handful of **patterns**. Once you can spot the pattern, the code almost writes itself. Each pattern has the same three parts:

1. **Before the loop:** set up the variable(s) that will hold your answer.
2. **Inside the loop:** look at one item and update those variables.
3. **After the loop:** return the answer.

```python
# Pattern: "best so far"
best = None                      # 1. set up
for n in [4, 9, 2]:
    if best is None or n > best: # 2. update when this item beats the best
        best = n
print(best)                      # 3. use the answer: 9
```

Write each function below as a plain `for` or `while` loop. No one-liners here; that's the next challenge.

--- task
Write **five functions**. Each one must `return` its answer.

**1. `running_max(nums)`**
- **Takes:** a list of numbers.
- **Returns:** a new list the same length, where each position holds the **biggest number seen so far** (from the start up to that position).
- **Examples:** `running_max([3, 1, 4, 1, 5])` returns `[3, 3, 4, 4, 5]`, `running_max([])` returns `[]`.

**2. `longest_run(text)`**
- **Returns:** the length of the longest stretch of the **same character repeated in a row**.
- **Examples:** `longest_run("aaabbbbcc")` returns `4` (the four b's), `longest_run("abc")` returns `1`, `longest_run("")` returns `0`.

**3. `first_repeat(items)`**
- **Returns:** the first item that turns up **a second time**, going left to right, or `None` if nothing repeats.
- **Examples:** `first_repeat([3, 1, 4, 1, 5, 3])` returns `1` (the second 1 comes before the second 3), `first_repeat("abc")` returns `None`.

**4. `count_down_by(start, step)`**
- **Takes:** a starting number and a positive step size.
- **Returns:** a list that starts at `start` and keeps subtracting `step`, keeping only numbers **above 0**. Use a `while` loop.
- **Examples:** `count_down_by(10, 3)` returns `[10, 7, 4, 1]`, `count_down_by(5, 5)` returns `[5]`, `count_down_by(0, 1)` returns `[]`.

**5. Bonus: `is_palindrome_2ptr(text)`**
- Same rules as `is_palindrome` in String toolkit: ignore anything that isn't a letter or digit, ignore case, and return `True` if it reads the same both ways.
- **But:** don't build a cleaned or reversed copy (no `[::-1]`, no `reversed()`, no `join`). Walk two positions toward each other with a `while` loop instead (see the Toolbox).
- **Examples:** `is_palindrome_2ptr("Never odd or even")` returns `True`, `is_palindrome_2ptr("ab")` returns `False`, `is_palindrome_2ptr("")` returns `True`.

--- toolbox
### Lists you build as you go
`result = []` makes an empty list, and `result.append(x)` adds to the end of it. (The full lists lesson is next.)

### Sets: a fast "have I seen this?"
`seen = set()` is an empty set. `seen.add(x)` remembers `x`, and `x in seen` checks for it. Sets get a full lesson next too.

```python
seen = set()
seen.add("a")
print("a" in seen, "b" in seen)   # True False
```

### The bigger of two: `max(a, b)`

```python
print(max(4, 9), max(7, 2))   # 9 7
```

### Remembering the previous item
Some patterns compare each item with the one before it. Keep it in a variable and update it at the end of every pass.

```python
previous = None
for ch in "aab":
    print(ch, ch == previous)
    previous = ch
# a False / a True / b False
```

### Two pointers
Keep one index at the start (`left = 0`) and one at the end (`right = len(text) - 1`), then move them toward each other while `left < right`. Each pass, either skip a character you don't care about or compare the two characters and step both inward.

```python
text = "abcba"
left, right = 0, len(text) - 1
while left < right:
    print(text[left], text[right])
    left += 1
    right -= 1
# a a / b b
```

--- starter
def running_max(nums):
    pass


def longest_run(text):
    pass


def first_repeat(items):
    pass


def count_down_by(start, step):
    pass


def is_palindrome_2ptr(text):
    pass

--- tests
def test_running_max():
    """running_max() tracks the best so far"""
    expect(running_max([3, 1, 4, 1, 5]), [3, 3, 4, 4, 5])
    expect(running_max([-5, -9, -2]), [-5, -5, -2])
    expect(running_max([]), [])

def test_longest_run():
    """longest_run() counts repeated characters"""
    expect(longest_run("aaabbbbcc"), 4)
    expect(longest_run("abc"), 1)
    expect(longest_run("zzz"), 3)
    expect(longest_run(""), 0)

def test_first_repeat():
    """first_repeat() finds the first second appearance"""
    expect(first_repeat([3, 1, 4, 1, 5, 3]), 1)
    expect(first_repeat("abca"), "a")
    expect(first_repeat("abc"), None)
    expect(first_repeat([]), None)

def test_count_down_by():
    """count_down_by() steps down while above zero"""
    expect(count_down_by(10, 3), [10, 7, 4, 1])
    expect(count_down_by(5, 5), [5])
    expect(count_down_by(0, 1), [])

def test_two_pointer_results():
    """is_palindrome_2ptr() gives the right answers"""
    for text, want in [("Never odd or even", True), ("A man, a plan, a canal: Panama!", True),
                       ("Python", False), ("ab", False), ("", True), ("a.", True), (".,!", True)]:
        expect(is_palindrome_2ptr(text), want, repr(text))

def test_two_pointer_no_copy():
    """is_palindrome_2ptr() walks two pointers instead of copying"""
    import ast
    fn = next((n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef) and n.name == "is_palindrome_2ptr"), None)
    check(fn is not None, "is_palindrome_2ptr isn't defined")
    body = ast.unparse(fn)
    check("[::-1]" not in body and "reversed(" not in body and ".join(" not in body,
          "Don't build a reversed or joined copy: walk two indexes toward each other.")
    check(any(isinstance(n, ast.While) for n in ast.walk(fn)), "Use a while loop for the two pointers.")

def test_loops_used():
    """the first four use loops, not one-liners"""
    import ast
    for name in ["running_max", "longest_run", "first_repeat", "count_down_by"]:
        fn = next((n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef) and n.name == name), None)
        check(fn is not None and any(isinstance(n, (ast.For, ast.While)) for n in ast.walk(fn)),
              f"Write {name} with a for or while loop: that's the practice here.")

--- hints
### running_max
- Pattern: **best so far**. Before the loop: an empty `result` list and a `best` variable set to `None` (meaning "nothing seen yet").
- For each `n`: if `best is None` or `n > best`, then `n` becomes the new `best`.
- Either way, `result.append(best)` at the end of every pass, so every position records the best at that moment. Return `result` after the loop.
### longest_run
- You need three variables before the loop: `best = 0` (longest run found), `current = 0` (length of the run you're in right now) and `previous = None` (the last character).
- For each `ch`: if it's the same as `previous`, the run continues, so `current += 1`. Otherwise a new run starts: `current = 1` and `previous = ch`.
- After updating `current`, keep the record: `best = max(best, current)`. Return `best` after the loop. An empty string never enters the loop, so it returns 0.
### first_repeat
- Pattern: **find first**. Keep a `seen = set()` of items you've passed.
- For each item: if it's already in `seen`, you've found it, so `return item` right there.
- Otherwise `seen.add(item)` and carry on. If the loop ends, nothing repeated, so `return None`.
### count_down_by
- `while` is for "repeat until something changes". Here: keep going `while n > 0`.
- Before the loop: `result = []` and `n = start`. Inside: append `n`, then `n -= step`.
- Return `result` after the loop. When `start` is 0, the condition is false from the beginning, so you get `[]`.
### is_palindrome_2ptr
- Start with `left, right = 0, len(text) - 1` and loop `while left < right:`.
- Each pass does **one** of four things: if `text[left]` isn't a letter/digit, `left += 1`; `elif` `text[right]` isn't, `right -= 1`; `elif` their lowercase versions differ, `return False`; `else` they match, so step both inward.
- If the pointers meet or cross without a mismatch, it's a palindrome: `return True` after the loop.

--- solution
def running_max(nums):
    result = []
    best = None
    for n in nums:
        if best is None or n > best:
            best = n
        result.append(best)
    return result


def longest_run(text):
    best = 0
    current = 0
    previous = None
    for ch in text:
        if ch == previous:
            current += 1
        else:
            current = 1
            previous = ch
        best = max(best, current)
    return best


def first_repeat(items):
    seen = set()
    for item in items:
        if item in seen:
            return item
        seen.add(item)
    return None


def count_down_by(start, step):
    result = []
    n = start
    while n > 0:
        result.append(n)
        n -= step
    return result


def is_palindrome_2ptr(text):
    """Compare from both ends inward, skipping non-alphanumerics, without copying."""
    left, right = 0, len(text) - 1
    while left < right:
        if not text[left].isalnum():
            left += 1
        elif not text[right].isalnum():
            right -= 1
        elif text[left].lower() != text[right].lower():
            return False
        else:
            left += 1
            right -= 1
    return True

--- notes
- Every function follows **set up → update per item → return**. When you're stuck on a loop, write those three parts as comments first and fill them in.
- `best = None` plus `best is None or n > best` works for any numbers, including all-negative lists. Starting `best = 0` would wrongly report 0 for `[-5, -9]`.
- In `longest_run`, `best = max(best, current)` runs on every pass, not only when a run ends. That way the last run counts too, with no extra check after the loop.
- `first_repeat` returns from **inside** the loop. That's the cleanest "find" pattern, and the `return None` after the loop documents the not-found case.
- Two pointers use no extra memory, while `cleaned == cleaned[::-1]` builds two copies. For short strings it doesn't matter, but the technique comes up constantly in interview-style problems.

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
Write **four functions**. Each one must `return` its answer. Don't use `import` in this one; practice doing it with plain dicts, sets and lists.

**1. `tally(words)`**
- **Takes:** a list of words.
- **Returns:** a **dict** where each key is a word and its value is how many times that word appears in the list.
- **Examples:** `tally(["a", "b", "a"])` returns `{"a": 2, "b": 1}`, `tally([])` returns `{}`.

**2. `unique_in_order(items)`**
- **Takes:** a list (or a string) of items.
- **Returns:** a **list** with the duplicates removed, keeping each item where it **first** appeared.
- **Examples:** `unique_in_order([3, 1, 3, 2, 1])` returns `[3, 1, 2]`, `unique_in_order("mississippi")` returns `["m", "i", "s", "p"]`.

**3. `invert(d)`**
- **Takes:** a dict.
- **Returns:** a new dict that goes the other way: each **value** of `d` becomes a key, mapped to a **list of the keys** that had that value, in the order they appear in `d`.
- **Example:** `invert({"a": 1, "b": 2, "c": 1})` returns `{1: ["a", "c"], 2: ["b"]}`.

**4. `common_items(a, b)`**
- **Takes:** two lists.
- **Returns:** a **sorted list** of the items that appear in **both** lists, each listed only once.
- **Examples:** `common_items([3, 1, 2, 2], [2, 3, 4])` returns `[2, 3]`, `common_items([1], [2])` returns `[]`.

--- toolbox
### Counting with a dict
`d.get(key, 0)` gives the current value for `key`, or `0` if the key isn't there yet. Add 1 and store it back, and that's a counter.

```python
counts = {}
for letter in "aba":
    counts[letter] = counts.get(letter, 0) + 1
print(counts)   # {'a': 2, 'b': 1}
```

### Remembering what you've seen: a set
`seen = set()` makes an empty set. `seen.add(x)` puts `x` in, and `x in seen` checks for it very quickly. A set never holds duplicates.

```python
seen = set()
seen.add("x")
print("x" in seen, "y" in seen)   # True False
```

### "Get the list for this key, or start a new one": `setdefault`
`d.setdefault(key, [])` returns the list already stored under `key`. If there isn't one, it first stores a new empty list there and returns that. Either way you can `.append()` to the result.

```python
groups = {}
groups.setdefault("odd", []).append(1)
groups.setdefault("odd", []).append(3)
print(groups)   # {'odd': [1, 3]}
```

### Things in both: set intersection `&`
`set(a)` turns a list into a set (dropping duplicates). `set(a) & set(b)` keeps only what's in both. `sorted(...)` turns any collection into a sorted list.

```python
print(sorted(set([3, 1, 3]) & set([1, 3, 5])))   # [1, 3]
```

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
### tally
- Start with an empty dict, `counts = {}`, and loop over the words.
- For each word, the new count is the old count plus one. The old count might not exist yet; see "Counting with a dict" in the Toolbox.
- `counts[word] = counts.get(word, ___) + 1` inside the loop, then `return counts` after it.
### unique_in_order
- You need two things: a list for the answer (keeps the order) and a set to remember what you've already added (fast to check).
- Loop over `items`. Only do something when the item is **not** in your `seen` set yet.
- When it's new: `seen.add(item)` and `result.append(item)`. After the loop, `return result`.
### invert
- Start with `result = {}` and loop over both keys and values at once: `for key, value in d.items():`.
- Each value becomes a key in `result`, and you add the old key to that value's list.
- One line does it: `result.setdefault(value, []).append(___)`. Fill in the blank, then `return result` after the loop.
### common_items
- "In both lists" is exactly what set intersection does. See the Toolbox.
- `set(a) & set(b)` gives the shared items with no duplicates, but sets have no order.
- Wrap it in `sorted(...)` to get a sorted list, and return that.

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

## `*args` and `**kwargs` collect extras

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
A **gradebook** is a dict that maps each student's name to a list of their scores, for example `{"ada": [95, 88], "alan": [72, 81, 77], "bob": []}`. Build four functions that work with it, one part at a time. Press **Check** after each part to see its tests turn green.

**Part 1: `average(scores)`**
- **Takes:** a list of numbers.
- **Returns:** their average (sum divided by how many there are), **rounded to 1 decimal place**.
- **If the list is empty:** don't return anything; **raise a `ValueError`** instead (see the Toolbox).
- **Examples:** `average([95, 88])` returns `91.5`, `average([72, 81, 77])` returns `76.7`.

**Part 2: `letter(avg)`**
- **Takes:** an average (a number).
- **Returns:** `"A"` for 90 or more, `"B"` for 80 or more, `"C"` for 70 or more, `"D"` for 60 or more, otherwise `"F"`.
- **Examples:** `letter(90)` returns `"A"`, `letter(89.9)` returns `"B"`, `letter(59.9)` returns `"F"`.

**Part 3: `report(book)`**
- **Takes:** a gradebook dict.
- **Returns:** a **list of strings**, one per student:
  - students **with** scores look like `"ada: 91.5 (A)"`: name, the average with exactly 1 decimal, then the letter grade in brackets
  - they're ordered by **highest average first**; when two averages tie, by **name A→Z**
  - students with **no** scores come **after** everyone else, as `"bob: no scores"`, in name order A→Z

**Part 4: `class_stats(book)`**
- **Takes:** a gradebook dict.
- **Returns:** a dict `{"best": name, "worst": name, "mean": number}`, using **only students who have scores**:
  - `"best"` is the name with the highest average, and `"worst"` the name with the lowest
  - `"mean"` is the average of their averages, rounded to 1 decimal
- **If nobody has scores:** raise a `ValueError`.

Keep the `if __name__ == "__main__":` block at the bottom: it's a demo that runs when you press **Run**.

--- toolbox
### Raising an error on purpose: `raise`
When a function gets input it can't handle, it can stop and report the problem with `raise`. The tests check that `average([])` does this. (Errors get a full lesson in Core Python.)

```python
def half(n):
    if n < 0:
        raise ValueError("n must not be negative")
    return n / 2
```

### Sum and count: `sum()` and `len()`
`sum(nums)` adds up a list, and `len(nums)` counts its items. The average is one divided by the other.

```python
print(sum([95, 88]), len([95, 88]))   # 183 2
```

### Exactly 1 decimal in text: `:.1f`
Inside an f-string, `:.1f` always shows one decimal place, even for whole numbers.

```python
print(f"{99:.1f}", f"{91.5:.1f}")   # 99.0 91.5
```

### Sorting by two things at once
`sorted(items, key=...)` sorts by whatever the key function returns. If it returns a **tuple**, Python compares the first parts, and only looks at the second part when the first parts tie. Putting a minus sign in front of a number flips that number's order to largest first.

```python
pairs = [("cy", 90), ("ada", 95), ("bob", 90)]
print(sorted(pairs, key=lambda p: (-p[1], p[0])))
# [('ada', 95), ('bob', 90), ('cy', 90)]
```

`lambda p: ...` is a tiny one-line function, and `p[1]` and `p[0]` are the parts of each pair.

### Which key has the biggest value? `max(d, key=d.get)`
`max(d)` on its own compares the dict's keys. Adding `key=d.get` makes it compare the **values** instead, while still giving you back the key.

```python
avgs = {"ada": 91.5, "alan": 76.7}
print(max(avgs, key=avgs.get), min(avgs, key=avgs.get))   # ada alan
```

### Looping over a dict's names and values
`for name, scores in book.items():` gives you each key and its value together.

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
### Part 1: average
- Check for the empty list first. An empty list is "falsy", so `if not scores:` is true when it's empty.
- In that case, `raise ValueError("no scores")`. Any message works.
- Otherwise the average is `sum(scores) / len(scores)`. Return it wrapped in `round(___, 1)`.
### Part 2: letter
- Check the bands from the **top** down: is it 90 or more? If not, is it 80 or more? …
- `if avg >= 90: return "A"`, then `if avg >= 80: return "B"`, and so on. Each `return` ends the function, so later checks only run if earlier ones failed.
- If none of the checks matched, the last line of the function is `return "F"`.
### Part 3: report
- Split the students into two groups first: those with scores and those without (`if scores:` / `if not scores:`).
- For the students with scores, make a list of `(name, average(scores))` pairs.
- Sort those pairs with the key `lambda pair: (-pair[1], pair[0])`: highest average first, then name A→Z. See the Toolbox.
- Turn each sorted pair into a line: `f"{name}: {avg:.1f} ({letter(avg)})"`. Then add the no-score lines, `f"{name}: no scores"`, for the names in `sorted(...)` order, and return the whole list.
### Part 4: class_stats
- Build a dict of averages for only the students who have scores: `{name: average(scores) for name, scores in book.items() if scores}` (that's a dict comprehension), or a normal loop that fills an empty dict.
- If that dict is empty, `raise ValueError(...)`.
- Best and worst: `max(averages, key=averages.get)` and `min(...)` the same way.
- Mean: `sum(averages.values()) / len(averages)`, rounded to 1 decimal. Return `{"best": ..., "worst": ..., "mean": ...}`.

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
