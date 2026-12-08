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
Write **four functions**, and try to make each one a single `return` line with a **comprehension** (from the lesson). The last test checks that you used at least four of them.

**1. `squares_of_evens(nums)`**
- **Takes:** a list of whole numbers.
- **Returns:** a list of the **squares** (the number times itself) of only the **even** numbers, in their original order.
- **Examples:** `squares_of_evens([1, 2, 3, 4])` returns `[4, 16]`, `squares_of_evens([-2, 0, 7])` returns `[4, 0]`.

**2. `word_lengths(text)`**
- **Takes:** a sentence.
- **Returns:** a **dict** mapping each word, **lowercased**, to its length. Words are separated by spaces. A word that appears twice just appears once in the dict.
- **Examples:** `word_lengths("Hi There hi")` returns `{"hi": 2, "there": 5}`, `word_lengths("")` returns `{}`.

**3. `flatten(matrix)`**
- **Takes:** a list of lists, like `[[1, 2], [3], []]`.
- **Returns:** one flat list with every inner item, in order: `[1, 2, 3]`.

**4. `transpose(matrix)`**
- **Takes:** a rectangular grid: a list of rows, where every row has the same length.
- **Returns:** the grid with rows and columns swapped. The first column becomes the first row, and so on.
- **Example:** `transpose([[1, 2, 3], [4, 5, 6]])` returns `[[1, 4], [2, 5], [3, 6]]`.

--- toolbox
### Looping over positions: `range(len(...))`
To visit every column of a grid by number, loop over `range(len(row))`. It gives 0, 1, 2, … up to the row's length minus one.

```python
row = ["a", "b", "c"]
print(list(range(len(row))))   # [0, 1, 2]
```

### Pairing things up: `zip`
`zip(a, b)` walks two lists side by side, giving `(a[0], b[0])`, then `(a[1], b[1])`, and so on. `zip(*grid)` passes every row of a grid to `zip` at once, which pairs up the first items of every row, then the second items… That's exactly a column!

```python
grid = [[1, 2], [3, 4]]
print(list(zip(*grid)))   # [(1, 3), (2, 4)]   tuples, so wrap each in list() if you need lists
```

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
### squares_of_evens
- A list comprehension has the shape `[what_to_keep for item in items if condition]`.
- "What to keep" is the square, `n * n`. The condition is "n is even", which is `n % 2 == 0`.
- `return [n * n for n in nums if ________]`
### word_lengths
- A dict comprehension looks like a list comprehension with `{key: value for ...}`.
- Lowercase the whole text first, then split it into words: `text.lower().split()`.
- `return {word: ______ for word in text.lower().split()}`, where the value is the word's length.
### flatten
- With a normal loop you'd write two loops: `for row in matrix:` and inside it `for cell in row:`, appending each `cell`.
- A comprehension can hold both `for` parts, written in the **same order** as the nested loops.
- `return [cell for row in matrix for ____ in ___]`
### transpose
- Think column by column: column number `i` is made of `row[i]` from every row.
- With a loop: for each `i` in `range(len(matrix[0]))`, build `[row[i] for row in matrix]`. That's one new row.
- Put that inside another comprehension: `[[row[i] for row in matrix] for i in range(len(matrix[0]))]`. (Or try the `zip(*matrix)` trick from the Toolbox, turning each tuple into a list.)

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

=== c02a
title: Loops ⇄ one-liners
kind: practice
level: 2
skills: for loops, comprehensions, any/all/sum, return expressions
returns: shout_all_loop, shout_all, has_long_loop, has_long, squares_dict_loop, squares_dict, total_length_loop, total_length
summary: Write the same thing twice, as a loop and as one return line, until the translation feels automatic.

--- lesson
## `return` works out the whole value first

`return something` doesn't mean "stop right here". It means **work out the value of `something` completely, then hand it back**. Anything that *produces a value* can go after `return`, including a comprehension, which is a loop squeezed into an expression.

These two functions are **the same function**:

```python
def lengths_loop(words):
    result = []                 # set up
    for w in words:             # loop
        result.append(len(w))   # what each item turns into
    return result               # hand it back

def lengths(words):
    return [len(w) for w in words]

print(lengths_loop(["hi", "there"]), lengths(["hi", "there"]))   # [2, 5] [2, 5]
```

Read the comprehension as the loop with its parts **rearranged**: `[what_to_append  for item in items  if condition]`.

## The four translations you'll use most

| Loop that… | One-liner |
|---|---|
| builds a list | `return [f(x) for x in items]` |
| builds a list but skips some | `return [f(x) for x in items if test(x)]` |
| builds a dict | `return {k(x): v(x) for x in items}` |
| adds things up | `return sum(f(x) for x in items)` |
| returns True as soon as one matches | `return any(test(x) for x in items)` |
| returns False as soon as one fails | `return all(test(x) for x in items)` |

`any(...)` stops as soon as it finds a `True`, just like a loop with an early `return True`.

```python
words = ["ok", "enormous"]
for w in words:                 # loop version of "is any word longer than 5?"
    if len(w) > 5:
        print("found one")
        break
print(any(len(w) > 5 for w in words))   # True
```

## When to stay with the loop

Use the plain loop when each item needs several steps, when you need to print or change things along the way, or whenever the one-liner would be hard to read. One-liners are for **building a value**.

--- task
Each pair of functions below does the same job twice. Write the `_loop` version as a normal `for` loop (no comprehension in it), and the other as a **single `return` line**. Tests check both the answers and the shape.

**1. `shout_all_loop(words)` and `shout_all(words)`**
- **Return:** a list of the words in UPPERCASE, each with `"!"` added.
- **Example:** `["hi", "go"]` → `["HI!", "GO!"]`

**2. `has_long_loop(words, n)` and `has_long(words, n)`**
- **Return:** `True` if **any** word is longer than `n` characters, otherwise `False`.
- **Examples:** `(["ok", "enormous"], 5)` → `True`, `(["a", "bb"], 2)` → `False`.
- The loop version should `return True` as soon as it finds one. The one-liner uses `any(...)`.

**3. `squares_dict_loop(k)` and `squares_dict(k)`**
- **Return:** a dict mapping each number from 1 to `k` (inclusive) to its square.
- **Example:** `3` → `{1: 1, 2: 4, 3: 9}`, and `0` → `{}`.

**4. `total_length_loop(words)` and `total_length(words)`**
- **Return:** the total number of characters in all the words together.
- **Example:** `["hi", "there"]` → `7`. The one-liner uses `sum(...)`.

--- toolbox
### Adding to a dict in a loop

```python
squares = {}
for n in range(1, 3):
    squares[n] = n * n
print(squares)   # {1: 1, 2: 4}
```

### `sum`, `any` and `all` take a generator
A comprehension written with round brackets, directly inside a function call, hands values to that function one at a time.

```python
print(sum(len(w) for w in ["hi", "yo"]))   # 4
print(any(n > 2 for n in [1, 5]))          # True
print(all(n > 2 for n in [1, 5]))          # False
```

--- starter
def shout_all_loop(words):
    pass


def shout_all(words):
    pass


def has_long_loop(words, n):
    pass


def has_long(words, n):
    pass


def squares_dict_loop(k):
    pass


def squares_dict(k):
    pass


def total_length_loop(words):
    pass


def total_length(words):
    pass

--- tests
import ast

def _fn(name):
    return next((n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef) and n.name == name), None)

def _is_loop(name):
    f = _fn(name)
    comps = (ast.ListComp, ast.DictComp, ast.SetComp, ast.GeneratorExp)
    return f is not None and any(isinstance(n, (ast.For, ast.While)) for n in ast.walk(f)) and not any(isinstance(n, comps) for n in ast.walk(f))

def _is_one_liner(name):
    f = _fn(name)
    body = [s for s in f.body if not (isinstance(s, ast.Expr) and isinstance(s.value, ast.Constant))] if f else []
    return len(body) == 1 and isinstance(body[0], ast.Return) and body[0].value is not None

def test_shout():
    """shout_all: both versions agree"""
    for fn in (shout_all_loop, shout_all):
        expect(fn(["hi", "go"]), ["HI!", "GO!"], fn.__name__)
        expect(fn([]), [], fn.__name__)

def test_has_long():
    """has_long: both versions agree"""
    for fn in (has_long_loop, has_long):
        expect(fn(["ok", "enormous"], 5), True, fn.__name__)
        expect(fn(["a", "bb"], 2), False, fn.__name__)
        expect(fn([], 0), False, fn.__name__)

def test_squares():
    """squares_dict: both versions agree"""
    for fn in (squares_dict_loop, squares_dict):
        expect(fn(3), {1: 1, 2: 4, 3: 9}, fn.__name__)
        expect(fn(0), {}, fn.__name__)

def test_total_length():
    """total_length: both versions agree"""
    for fn in (total_length_loop, total_length):
        expect(fn(["hi", "there"]), 7, fn.__name__)
        expect(fn([]), 0, fn.__name__)

def test_shapes():
    """_loop versions use a loop; the others are one return line"""
    for base in ("shout_all", "has_long", "squares_dict", "total_length"):
        check(_is_loop(base + "_loop"), f"{base}_loop should be a plain for loop with no comprehension inside.")
        check(_is_one_liner(base), f"{base} should be a single return line.")

--- hints
### shout_all
- Loop version: `result = []`, then `for w in words:` with `result.append(w.upper() + "!")`, then `return result`.
- One-liner: take the part inside `append(...)`, put it first, and put the `for` after it, all in square brackets.
- `return [______ for w in words]`
### has_long
- Loop version: `for w in words:` and `if len(w) > n: return True`. After the loop, `return False`.
- One-liner: the test inside your `if` becomes the thing `any` checks for each word.
- `return any(len(w) > n for w in ______)`
### squares_dict
- Loop version: `squares = {}`, then `for i in range(1, k + 1):` with `squares[i] = i * i`, then return it.
- One-liner: a dict comprehension has `key: value` at the front. Here the key is `i` and the value is `i * i`.
- `return {i: ____ for i in range(1, k + 1)}`
### total_length
- Loop version: `total = 0`, then add `len(w)` for each word, then `return total`.
- One-liner: `sum(...)` adds up whatever the generator produces. What should it produce for each word?
- `return sum(______ for w in words)`

--- solution
def shout_all_loop(words):
    result = []
    for w in words:
        result.append(w.upper() + "!")
    return result


def shout_all(words):
    return [w.upper() + "!" for w in words]


def has_long_loop(words, n):
    for w in words:
        if len(w) > n:
            return True
    return False


def has_long(words, n):
    return any(len(w) > n for w in words)


def squares_dict_loop(k):
    squares = {}
    for i in range(1, k + 1):
        squares[i] = i * i
    return squares


def squares_dict(k):
    return {i: i * i for i in range(1, k + 1)}


def total_length_loop(words):
    total = 0
    for w in words:
        total += len(w)
    return total


def total_length(words):
    return sum(len(w) for w in words)

--- notes
- Line the pairs up and you can see the translation rule: **the expression inside `append(...)` (or the value you add or test) moves to the front, and the `for` line moves to the back.** Everything else (the empty list, the `return`) disappears because the comprehension does it for you.
- `has_long_loop` and `any(...)` both stop at the first match. `any` isn't slower or lazier than the loop; it *is* that loop.
- Neither version is "better" in general. The one-liner wins when it reads like a sentence; the loop wins when there are several steps per item.

=== c02b
title: Nested loops
kind: practice
level: 3
skills: nested loops, grids, pairs, enumerate, bounds checking
returns: times_table, pairs_summing_to, find_in_grid, count_neighbors
summary: Loops inside loops: tables, every pair, searching a grid and counting neighbors.

--- lesson
A loop inside a loop runs the **whole inner loop once for every pass of the outer loop**:

```python
for row in range(2):
    for col in range(3):
        print(row, col, end=" | ")
    print()
# 0 0 | 0 1 | 0 2 |
# 1 0 | 1 1 | 1 2 |
```

The outer loop picks a row, and the inner loop walks every column in that row. That's how you visit every cell of a grid, every pair of items, or every combination of two things.

**Grids** are usually a list of rows. With strings, `grid[r][c]` is the character in row `r`, column `c`:

```python
grid = ["#..",
        ".#."]
print(grid[1][1], len(grid), len(grid[0]))   # # 2 3   (rows, then columns)
```

--- task
Write **four functions** using nested loops.

**1. `times_table(n)`**
- **Returns:** a list of `n` rows. Row number `i` (counting from 1) is the list `[i*1, i*2, …, i*n]`.
- **Example:** `times_table(3)` returns `[[1, 2, 3], [2, 4, 6], [3, 6, 9]]`.

**2. `pairs_summing_to(nums, target)`**
- **Returns:** a list of `(a, b)` tuples for every pair of **different positions** in `nums` whose values add up to `target`. `a` comes from the earlier position. Pairs are listed in the order you'd find them going left to right.
- **Examples:** `pairs_summing_to([1, 2, 3, 4, 5], 6)` returns `[(1, 5), (2, 4)]`, `pairs_summing_to([3, 3], 6)` returns `[(3, 3)]`, `pairs_summing_to([3], 6)` returns `[]`.

**3. `find_in_grid(grid, ch)`**
- **Takes:** a grid (a list of equal-length strings) and one character.
- **Returns:** a list of `(row, col)` positions where `ch` appears, scanning row by row, left to right.
- **Example:** `find_in_grid(["#..", ".#."], "#")` returns `[(0, 0), (1, 1)]`.

**4. `count_neighbors(grid, r, c)`**
- **Returns:** how many of the up-to-8 cells **touching** `(r, c)` (including diagonals, not counting the cell itself) contain `"#"`. Cells past the edge of the grid don't exist and don't count.
- **Examples:** with `grid = ["##.", "#.#", "..."]`, `count_neighbors(grid, 1, 1)` returns `4`, and `count_neighbors(grid, 0, 0)` returns `2`.

--- toolbox
### Each item with everything after it
`enumerate` gives the position, and slicing from `i + 1` gives everything after that position, so the inner loop never pairs an item with itself or repeats a pair.

```python
nums = ["a", "b", "c"]
for i, x in enumerate(nums):
    for y in nums[i + 1:]:
        print(x, y, end="  ")
# a b  a c  b c
```

### Row and column numbers together

```python
grid = ["ab", "cd"]
for r, row in enumerate(grid):
    for c, ch in enumerate(row):
        print((r, c), ch, end="  ")
# (0, 0) a  (0, 1) b  (1, 0) c  (1, 1) d
```

### Stepping around a cell
The 8 neighbors are the cell's position plus every combination of -1, 0 and +1, except (0, 0).

```python
for dr in (-1, 0, 1):
    for dc in (-1, 0, 1):
        if (dr, dc) != (0, 0):
            print((dr, dc), end=" ")
```

### Is a position inside the grid?

```python
grid = ["ab", "cd"]
r, c = 2, 0
print(0 <= r < len(grid) and 0 <= c < len(grid[0]))   # False   row 2 doesn't exist
```

--- starter
def times_table(n):
    pass


def pairs_summing_to(nums, target):
    pass


def find_in_grid(grid, ch):
    pass


def count_neighbors(grid, r, c):
    pass

--- tests
GRID = ["##.",
        "#.#",
        "..."]

def test_times_table():
    """times_table() builds rows of products"""
    expect(times_table(3), [[1, 2, 3], [2, 4, 6], [3, 6, 9]])
    expect(times_table(1), [[1]])
    expect(times_table(0), [])

def test_pairs():
    """pairs_summing_to() finds each pair once, in order"""
    expect(pairs_summing_to([1, 2, 3, 4, 5], 6), [(1, 5), (2, 4)])
    expect(pairs_summing_to([3, 3], 6), [(3, 3)])
    expect(pairs_summing_to([3], 6), [])
    expect(pairs_summing_to([2, 4, 2], 6), [(2, 4), (4, 2)])

def test_find():
    """find_in_grid() scans row by row"""
    expect(find_in_grid(["#..", ".#."], "#"), [(0, 0), (1, 1)])
    expect(find_in_grid(GRID, "x"), [])

def test_neighbors_middle():
    """count_neighbors() counts all 8 directions"""
    expect(count_neighbors(GRID, 1, 1), 4)

def test_neighbors_edges():
    """count_neighbors() ignores cells past the edge"""
    expect(count_neighbors(GRID, 0, 0), 2)
    expect(count_neighbors(GRID, 2, 2), 1)
    expect(count_neighbors(GRID, 0, 2), 2)

--- hints
### times_table
- The outer loop picks the row number `i` from 1 to `n`. The inner loop picks the column number `j` from 1 to `n`.
- Build each row as its own list: inside the outer loop, `row = []`, then the inner loop appends `i * j`, then append `row` to the table.
- Or as a nested comprehension: `[[i * j for j in range(1, n + 1)] for i in range(1, ____)]`.
### pairs_summing_to
- You need every pair of **different** positions, each pair once. The Toolbox shows the `enumerate` plus `nums[i + 1:]` trick.
- `for i, a in enumerate(nums):` then `for b in nums[i + 1:]:`. Now `a` is always the earlier one.
- Inside: `if a + b == target: pairs.append((a, b))`. Return `pairs` after both loops.
### find_in_grid
- Two loops with `enumerate`, the outer over rows and the inner over characters in the row, give you `r`, `c` and the character together.
- `if cell == ch: found.append((r, c))`.
### count_neighbors
- Loop `dr` over `(-1, 0, 1)` and `dc` over `(-1, 0, 1)`, and skip the pair `(0, 0)` because that's the cell itself.
- The neighbor's position is `nr, nc = r + dr, c + dc`. Check it's inside the grid before looking: `0 <= nr < len(grid) and 0 <= nc < len(grid[0])`.
- If it's inside and `grid[nr][nc] == "#"`, add 1 to a counter. Return the counter after both loops.

--- solution
def times_table(n):
    return [[i * j for j in range(1, n + 1)] for i in range(1, n + 1)]


def pairs_summing_to(nums, target):
    pairs = []
    for i, a in enumerate(nums):
        for b in nums[i + 1:]:
            if a + b == target:
                pairs.append((a, b))
    return pairs


def find_in_grid(grid, ch):
    found = []
    for r, row in enumerate(grid):
        for c, cell in enumerate(row):
            if cell == ch:
                found.append((r, c))
    return found


def count_neighbors(grid, r, c):
    """Count '#' cells among the up-to-8 cells around (r, c)."""
    count = 0
    for dr in (-1, 0, 1):
        for dc in (-1, 0, 1):
            if (dr, dc) == (0, 0):
                continue
            nr, nc = r + dr, c + dc
            if 0 <= nr < len(grid) and 0 <= nc < len(grid[0]) and grid[nr][nc] == "#":
                count += 1
    return count

--- notes
- Nested loops multiply: 10 rows × 10 columns is 100 passes, and every pair of 1,000 items is about 500,000. Fine for small data, but this is why "compare everything with everything" gets slow on big inputs.
- `nums[i + 1:]` is the cleanest way to visit each pair once without index arithmetic. It makes a small copy each time; for huge lists you'd loop over `range(i + 1, len(nums))` instead.
- The bounds check comes **before** `grid[nr][nc]`, and `and` stops at the first false part, so the lookup never runs for positions outside the grid. Negative indexes are the sneaky case: `grid[-1]` doesn't raise an error, it quietly gives you the last row, which is why the check has `0 <=` too.
- `count_neighbors` is the heart of Conway's Game of Life. Count neighbors for every cell and apply a rule, and you have a famous simulation. Try it in the Playground.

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
Write **four functions** that use `sorted()`, `min()` or `max()` with a `key=` function (see the lesson above).

**1. `sort_by_last(names)`**
- **Takes:** a list of names in the form `"First Last"` (exactly two words each).
- **Returns:** a **new** sorted list, ordered by **last name**, and by **first name** when last names match. Ignore upper/lower case when comparing. Don't change the original list.
- **Example:** `["Grace Hopper", "Alan Turing", "Ada Lovelace", "alan Hopper"]` returns `["alan Hopper", "Grace Hopper", "Ada Lovelace", "Alan Turing"]`.

**2. `top_n(scores, n)`**
- **Takes:** a dict `{name: score}` and a number `n`.
- **Returns:** a list of the best `n` entries as `(name, score)` tuples, **highest score first**. Equal scores are ordered by name A→Z. If `n` is bigger than the number of entries, return them all.
- **Example:** `top_n({"cy": 90, "ada": 95, "bob": 90, "dee": 70}, 3)` returns `[("ada", 95), ("bob", 90), ("cy", 90)]`.

**3. `longest_word(text)`**
- **Takes:** a sentence.
- **Does:** splits it into words and trims these punctuation marks from the ends of each word: `.` `,` `!` `?` `;` `:`
- **Returns:** the longest trimmed word. On a tie, the one that comes **first** wins.
- **Examples:** `longest_word("Hi, wonderful world!")` returns `"wonderful"`, `longest_word("cat dog emu")` returns `"cat"`.

**4. `rank_words(words)`**
- **Returns:** the words sorted by **length** (shortest first), and alphabetically when lengths are equal.
- **Example:** `rank_words(["pear", "fig", "apple", "kiwi", "ab"])` returns `["ab", "fig", "kiwi", "pear", "apple"]`.

--- toolbox
### A key function can be a normal `def`
`key=` accepts any function, not just a `lambda`. When the key needs a couple of steps, a small named function inside your function reads better.

```python
def by_length_then_text(word):
    return (len(word), word)

print(sorted(["bb", "a", "ab"], key=by_length_then_text))   # ['a', 'ab', 'bb']
```

### Trimming certain characters: `.strip(chars)`
`.strip()` with text inside the brackets removes **any** of those characters from both ends, but never from the middle.

```python
print("!!wow,".strip("!,"))   # wow
```

### Dict items as pairs, and taking the first few
`scores.items()` gives `(key, value)` tuples. A slice like `[:3]` takes the first three items of a list, and it's fine if the list is shorter.

```python
d = {"a": 1, "b": 2}
print(list(d.items()))      # [('a', 1), ('b', 2)]
print([1, 2][:5])           # [1, 2]
```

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
### sort_by_last
- Your key function receives one full name, like `"Grace Hopper"`, and must return what to sort by.
- `first, last = full.split()` gives you both parts.
- Return a tuple, last name first: `return (last.lower(), first.lower())`. Then `return sorted(names, key=key)`. `sorted` already makes a new list.
### top_n
- Work with the pairs: `scores.items()` gives `(name, score)` tuples.
- Sort them with a key that puts high scores first and breaks ties by name: `lambda kv: (-kv[1], kv[0])`. (`kv[1]` is the score; the minus flips it.)
- `sorted(scores.items(), key=...)` gives the full ranking. Slice off the first `n` with `[:n]` and return it.
### longest_word
- First make the list of cleaned words: `[w.strip(".,!?;:") for w in text.split()]`.
- `max(words, key=len)` finds the longest. When there's a tie, `max` keeps the first one it saw, which is exactly the rule here.
### rank_words
- Sort by two things: length first, then the word itself.
- `return sorted(words, key=lambda w: (len(w), ___))`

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
**1. `safe_int(text, default=0)`**
- **Takes:** some text, and an optional `default` value (0 if not given).
- **Returns:** the text converted to a whole number with `int()`. Spaces around it are fine.
- **If** the text isn't a whole number (like `"4.2"` or `"abc"`), return `default` instead of crashing.
- **Examples:** `safe_int("42")` returns `42`, `safe_int(" -7 ")` returns `-7`, `safe_int("abc", default=None)` returns `None`.

**2. `ConfigError`**: create your own error type, a class named `ConfigError` that is a kind of `ValueError` (see the Toolbox).

**3. `parse_config(lines)`**
- **Takes:** a list of text lines like `"name = forge"`.
- **Returns:** a dict of key → value, e.g. `{"name": "forge"}`, with spaces trimmed around both key and value (values stay strings).
- **Skip** blank lines, and lines whose first non-space character is `#` (comments).
- **Split only on the first `=`**: `"url = a=b"` gives `{"url": "a=b"}`.
- **Raise `ConfigError`** (counting lines from 1, including skipped ones):
  - a line with no `=` → message starting `"line N:"`
  - a line with nothing before the `=` → message starting `"line N:"`
  - a key that already appeared → exactly `"line N: duplicate key 'name'"`

--- toolbox
### Your own error type
Making a class that inherits from `ValueError` creates a new error type. It acts like a `ValueError` in every way but has its own name. A class body can be just a docstring.

```python
class TooCold(ValueError):
    """Temperature below the allowed range."""

try:
    raise TooCold("line 3: too cold")
except ValueError as e:              # a TooCold is also a ValueError
    print(type(e).__name__, e)       # TooCold line 3: too cold
```

### Splitting at the first `=`: `.partition()`
`text.partition("=")` always returns three parts: before, the separator, and after. If there's no `=`, the middle part is `""`, which is an easy way to detect a missing `=`.

```python
print("url = a=b".partition("="))   # ('url ', '=', ' a=b')
print("oops".partition("="))        # ('oops', '', '')
```

### Line numbers from 1: `enumerate(..., start=1)`

```python
for number, line in enumerate(["a", "b"], start=1):
    print(number, line)   # 1 a / 2 b
```

### Quotes in messages: `!r`
`{key!r}` inside an f-string shows the value the way Python would write it, with quotes for strings.

```python
key = "name"
print(f"duplicate key {key!r}")   # duplicate key 'name'
```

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
### safe_int
- Trying something that might fail is what `try` / `except` is for (see the lesson above).
- Put `return int(text)` inside `try:`. What error does `int("abc")` raise? Catch exactly that one.
- In the `except ValueError:` block, `return default`.
### ConfigError
- It's two lines: `class ConfigError(ValueError):` and an indented docstring (or `pass`) underneath.
### parse_config
- Start with `config = {}` and loop with `for number, raw in enumerate(lines, start=1):`. Strip each line first: `line = raw.strip()`.
- Skip the lines you don't care about early: `if not line or line.startswith("#"): continue`.
- Split with `key, sep, value = line.partition("=")`, then `key = key.strip()`. Now check the error cases in order: `if not sep:` (no `=`) → `raise ConfigError(f"line {number}: ...")`; `if not key:` → same idea.
- Duplicate check: `if key in config:` → `raise ConfigError(f"line {number}: duplicate key {key!r}")`. Otherwise `config[key] = value.strip()`. After the loop, `return config`.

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
Write **five functions** using `enumerate`, `zip` and friends. Don't use `range(len(...))` anywhere; the last test checks.

**1. `pairwise_diff(nums)`**
- **Returns:** a list of the differences between each number and the **next** one (next minus current).
- **Examples:** `pairwise_diff([1, 4, 9, 16])` returns `[3, 5, 7]`, `pairwise_diff([5])` returns `[]`.

**2. `full_names(firsts, lasts)`**
- **Takes:** a list of first names and a list of last names.
- **Returns:** a list of `"First Last"` strings, pairing them in order and stopping when the **shorter** list runs out.
- **Example:** `full_names(["Ada", "Alan", "Grace"], ["Lovelace", "Turing"])` returns `["Ada Lovelace", "Alan Turing"]`.

**3. `all_unique(items)`**
- **Returns:** `True` if no item appears more than once, otherwise `False`. An empty input counts as unique.
- **Examples:** `all_unique([1, 2, 3])` returns `True`, `all_unique("hello")` returns `False`.

**4. `positions(items, target)`**
- **Returns:** a list of every **index** (position, counting from 0) where `target` appears.
- **Examples:** `positions("banana", "a")` returns `[1, 3, 5]`, `positions([1, 2], 9)` returns `[]`.

**5. `numbered(lines)`**
- **Returns:** the lines with numbers in front, counting from 1: `numbered(["first", "second"])` returns `["1. first", "2. second"]`.

--- toolbox
### Walking two lists together: `zip`
`zip(a, b)` gives pairs: the first items of both, then the second items of both… It **stops at the shorter list**.

```python
for x, y in zip([1, 2, 3], ["a", "b"]):
    print(x, y)   # 1 a / 2 b
```

### Each item and the next one
`nums[1:]` is the list without its first item. Zipping a list with that shifted copy pairs every item with its neighbor.

```python
nums = [1, 4, 9]
print(list(zip(nums, nums[1:])))   # [(1, 4), (4, 9)]
```

### Position and item together: `enumerate`
`enumerate(items)` gives `(index, item)` pairs starting at 0. Add `start=1` to count from 1 instead.

```python
for i, ch in enumerate("hey"):
    print(i, ch)   # 0 h / 1 e / 2 y
```

### Duplicates vanish in a set
`set(items)` drops repeats, so if the set is smaller than the original, something was repeated.

```python
print(len("hello"), len(set("hello")))   # 5 4
```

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
### pairwise_diff
- You need each number together with the one after it. The Toolbox shows how `zip(nums, nums[1:])` pairs neighbors.
- For each pair `(a, b)` the difference is `b - a`.
- `return [b - a for a, b in zip(____, ____)]`
### full_names
- `zip(firsts, lasts)` pairs them and already stops at the shorter list.
- `return [f"{first} {last}" for first, last in zip(firsts, lasts)]`
### all_unique
- Compare how many items there are with how many **different** items there are.
- `return len(set(items)) == len(items)`. (For a string, `len` counts characters, which works the same way.)
### positions
- `enumerate(items)` gives you each index next to its item.
- Keep the index only when the item matches: `[i for i, item in enumerate(items) if item == ______]`
### numbered
- `enumerate(lines, start=1)` gives `(1, "first")`, `(2, "second")`…
- `return [f"{n}. {line}" for n, line in enumerate(lines, start=1)]`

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
**1. `format_table(headers, rows)`**
- **Takes:** `headers`, a list of column titles, and `rows`, a list of rows (each a list of values, which can be numbers or text).
- **Returns:** **one string** with lines separated by `"\n"` (no newline at the very end):
  1. the header line
  2. a rule line made of `-` characters
  3. one line per row
- **Column width** = the length of the longest cell in that column, header included. Convert every value to text with `str()` first.
- **Cells** are left-aligned and padded with spaces to the column width, and columns are joined by `" | "`.
- **The rule line** has as many `-` as each column is wide, with columns joined by `"-+-"`.
- **No line** may end with spaces.
- **Example:** `format_table(["name", "lang", "year"], [["Ada", "Python", 1991], ["Grace", "COBOL", 59]])` returns:
  ```
  name  | lang   | year
  ------+--------+-----
  Ada   | Python | 1991
  Grace | COBOL  | 59
  ```

**2. `wrap_text(text, width)`**
- **Returns:** a **list of lines**. Fill each line with as many words as fit, separated by single spaces, without the line getting longer than `width`.
- If a single word is longer than `width`, it goes on a line by itself.
- Extra spaces and newlines in `text` are ignored.
- **Example:** `wrap_text("The quick brown fox jumps over the lazy dog", 12)` returns `["The quick", "brown fox", "jumps over", "the lazy dog"]`.

--- toolbox
### Padding to a width chosen at runtime
`f"{cell:<{w}}"` pads `cell` with spaces on the right until it's `w` characters wide. The width can come from a variable. `"ab".ljust(5)` does the same thing.

```python
w = 6
print(f"[{'Ada':<{w}}]")   # [Ada   ]
```

### Removing trailing spaces: `.rstrip()`

```python
print(repr("Grace | 59   ".rstrip()))   # 'Grace | 59'
```

### Columns of a grid: `zip(*rows)`
`zip(*rows)` gives you the grid column by column (as tuples).

```python
rows = [["name", "lang"], ["Ada", "Python"]]
print(list(zip(*rows)))   # [('name', 'Ada'), ('lang', 'Python')]
```

### Biggest of something: `max(...)` with a generator

```python
print(max(len(word) for word in ["a", "abc", "ab"]))   # 3
```

### Joining lines: `"\n".join(lines)`
`"\n"` is a newline character, so joining with it puts each item on its own line.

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
### format_table
- Step 1, normalize: make one list of rows that includes the header and has every cell as text: `table = [[str(cell) for cell in row] for row in [headers] + rows]`.
- Step 2, widths: for each column, the longest cell. `widths = [max(len(cell) for cell in column) for column in zip(*table)]`.
- Step 3, render one row: pad each cell to its width and join with `" | "`: `" | ".join(f"{cell:<{w}}" for cell, w in zip(row, widths)).rstrip()`. Put that in a small helper function so you can reuse it for every row.
- Step 4: the rule is `"-+-".join("-" * w for w in widths)`. Build the list `[header line, rule, row lines…]` and `return "\n".join(...)` it.
### wrap_text
- Walk through the words one at a time (`text.split()` handles all the extra spaces), keeping a `current` list of words for the line you're filling.
- Before adding a word, work out how long the line would become: the current line's length + 1 (for the space) + the word's length. If `current` is empty, it's just the word's length.
- If that would be longer than `width` **and** `current` isn't empty, finish the line: `lines.append(" ".join(current))`, then start fresh with `current = [word]`. Otherwise just `current.append(word)`.
- After the loop, don't forget the last line: `if current: lines.append(" ".join(current))`. Then return `lines`.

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

=== c08a
title: Tracing recursion
kind: read
level: 2
skills: recursion, call stack, base case, tracing
summary: Follow a recursive function call by call, and see what each call waits for and what comes back.

--- lesson
## A function can call itself

Recursion sounds like magic, but Python treats it exactly like calling any other function. When a function calls itself, Python:

1. **pauses** the current call right where it is,
2. starts a **brand-new copy** of the function with the new argument,
3. waits for that copy to `return`,
4. then **resumes** the paused call, using the returned value.

Each paused call keeps its **own** variables. They don't overwrite each other.

```python
def total(n):
    if n == 0:              # base case: simple enough to answer directly
        return 0
    return n + total(n - 1) # smaller problem, then finish the work

print(total(3))   # 6
```

## Trace it like a stack of notes

Write each call on a new line, indented under the one waiting for it. Go **down** until you hit the base case, then come back **up**, filling in the blanks:

| Call | Needs | Waits for | Gets back | Returns |
|---|---|---|---|---|
| `total(3)` | `3 + total(2)` | `total(2)` | 3 | **6** |
| `total(2)` | `2 + total(1)` | `total(1)` | 1 | 3 |
| `total(1)` | `1 + total(0)` | `total(0)` | 0 | 1 |
| `total(0)` | base case | nothing | | **0** |

Read it bottom-up: `total(0)` returns 0, so `total(1)` can finish with `1 + 0 = 1`, then `total(2)` with `2 + 1 = 3`, then `total(3)` with `3 + 3 = 6`.

## Before or after the recursive call?

Code **before** the recursive call runs on the way **down**. Code **after** it runs on the way back **up**, in reverse order. Press **Try it** on both and compare:

```python
def down(n):
    if n == 0:
        return
    print("going down", n)
    down(n - 1)

def up(n):
    if n == 0:
        return
    up(n - 1)
    print("coming up", n)

down(3)
up(3)
```

## The two rules

- **A base case** that returns without recursing. Without one, the calls never stop and Python gives up with a `RecursionError` (after about 1000 calls).
- **Every recursive call must get closer to the base case**, e.g. `n - 1`, a shorter string or a smaller list.

> When you write recursion, trust the smaller call. Assume `total(n - 1)` already gives the right answer, and only ask yourself how to use it to answer for `n`.

--- quiz
?! What does this print?
```python
def f(n):
    if n == 0:
        return 0
    return n + f(n - 1)
print(f(4))
```
- 4
- 0
* 10
> 4 + 3 + 2 + 1 + 0 = 10. Each call adds its own `n` to whatever the smaller call returns.

? How many times does `f` run in total for `f(4)`, counting the first call?
- 4
* 5
- 1
> `f(4)`, `f(3)`, `f(2)`, `f(1)` and `f(0)`. The base case is a call too.

?! What does this print?
```python
def down(n):
    if n == 0:
        return
    print(n, end=" ")
    down(n - 1)
down(3)
```
* 3 2 1
- 1 2 3
- 3 2 1 0
> The print comes **before** the recursive call, so each number prints on the way down. `down(0)` returns before printing anything.

?! What does this print?
```python
def up(n):
    if n == 0:
        return
    up(n - 1)
    print(n, end=" ")
up(3)
```
- 3 2 1
* 1 2 3
- 0 1 2 3
> The print comes **after** the recursive call, so `up(3)` waits for `up(2)`, which waits for `up(1)`… The deepest call prints first, on the way back up.

?! What does this print?
```python
def digits(n):
    if n < 10:
        return [n]
    return digits(n // 10) + [n % 10]
print(digits(472))
```
- [2, 7, 4]
* [4, 7, 2]
- [472]
> `digits(472)` waits for `digits(47)`, which waits for `digits(4)`, which returns `[4]`. On the way back up, each call adds its own last digit: `[4] + [7]`, then `[4, 7] + [2]`.

?! What does this print?
```python
def forever(n):
    return forever(n + 1)
try:
    forever(0)
except RecursionError:
    print("too deep")
```
- 0
* too deep
- nothing, it runs forever
> There's no base case, so the calls pile up until Python stops them with a `RecursionError`.

=== c08b
title: Recursion warm-ups
kind: practice
level: 2
skills: recursion, base cases, slicing
returns: countdown, power, reverse, list_sum, is_pal
summary: Five small recursive functions: count down, powers, reversing, summing and palindromes.

--- task
Write **five recursive functions**: each one must **call itself** (a test checks). No loops needed.

**1. `countdown(n)`**
- **Returns:** a list from `n` down to 1. `countdown(0)` returns `[]`.
- **Example:** `countdown(4)` returns `[4, 3, 2, 1]`.

**2. `power(base, exp)`**
- **Takes:** a number and a whole-number exponent, 0 or more.
- **Returns:** `base` multiplied by itself `exp` times. Anything to the power 0 is `1`. Don't use `**` or `pow()`.
- **Examples:** `power(2, 5)` returns `32`, `power(7, 0)` returns `1`.

**3. `reverse(text)`**
- **Returns:** the text backwards. Don't use `[::-1]` or `reversed()`.
- **Examples:** `reverse("forge")` returns `"egrof"`, `reverse("")` returns `""`.

**4. `list_sum(nums)`**
- **Returns:** the total of a list of numbers. Don't use `sum()`.
- **Examples:** `list_sum([4, 5, 6])` returns `15`, `list_sum([])` returns `0`.

**5. `is_pal(text)`**
- **Returns:** `True` if the text reads exactly the same backwards (case and spaces count here), otherwise `False`.
- **Examples:** `is_pal("racecar")` returns `True`, `is_pal("abca")` returns `False`, `is_pal("")` returns `True`.

--- toolbox
### First, rest and middle of a sequence
Slicing gives you "a smaller version of the same problem", which is exactly what recursion needs.

```python
word = "forge"
print(word[0], word[1:])    # f orge     first letter, then the rest
print(word[-1], word[1:-1]) # e org      last letter, then the middle
nums = [4, 5, 6]
print(nums[0], nums[1:])    # 4 [5, 6]
```

### Joining lists with `+`
`[4] + [3, 2]` makes a new list `[4, 3, 2]`, which is handy for building a list on the way back up.

```python
print([4] + [3, 2, 1])   # [4, 3, 2, 1]
```

### The recipe
1. **Base case:** what's the smallest input you can answer straight away? (0, an empty string, an empty list…)
2. **Recursive case:** assume the function already works on a smaller input. How do you turn that answer into the answer for this input?

--- starter
def countdown(n):
    pass


def power(base, exp):
    pass


def reverse(text):
    pass


def list_sum(nums):
    pass


def is_pal(text):
    pass

--- tests
import ast

def _calls_itself(name):
    fn = next((n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef) and n.name == name), None)
    return fn is not None and any(isinstance(c, ast.Call) and getattr(c.func, "id", "") == name for c in ast.walk(fn))

def _body(name):
    fn = next((n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef) and n.name == name), None)
    return ast.unparse(fn) if fn else ""

def test_countdown():
    """countdown() lists n down to 1"""
    expect(countdown(4), [4, 3, 2, 1])
    expect(countdown(1), [1])
    expect(countdown(0), [])

def test_power():
    """power() multiplies repeatedly"""
    expect(power(2, 5), 32)
    expect(power(7, 0), 1)
    expect(power(-3, 3), -27)
    check("**" not in _body("power") and "pow(" not in _body("power"), "Build power from multiplication, not ** or pow().")

def test_reverse():
    """reverse() flips the text"""
    expect(reverse("forge"), "egrof")
    expect(reverse("a"), "a")
    expect(reverse(""), "")
    check("[::-1]" not in _body("reverse") and "reversed(" not in _body("reverse"), "Reverse it recursively, without [::-1] or reversed().")

def test_list_sum():
    """list_sum() adds up a list"""
    expect(list_sum([4, 5, 6]), 15)
    expect(list_sum([]), 0)
    check("sum(" not in _body("list_sum").replace("list_sum(", ""), "Add it up recursively, without sum().")

def test_is_pal():
    """is_pal() checks both ends inward"""
    for text, want in [("racecar", True), ("abba", True), ("abca", False), ("", True), ("a", True), ("Aa", False)]:
        expect(is_pal(text), want, repr(text))

def test_all_recursive():
    """every function calls itself"""
    for name in ["countdown", "power", "reverse", "list_sum", "is_pal"]:
        check(_calls_itself(name), f"{name} should call itself (be recursive).")

--- hints
### countdown
- Base case: when `n` is 0 there's nothing to count, so `return []`.
- Trust the smaller call: `countdown(n - 1)` already gives `[n-1, …, 1]`. You just need to put `n` in front.
- `return [n] + countdown(______)`
### power
- Base case: anything to the power 0 is 1, so `if exp == 0: return 1`.
- 2⁵ is 2 × 2⁴. In general `base` to the power `exp` is `base` times `base` to the power `exp - 1`.
- `return base * power(base, ______)`
### reverse
- Base case: an empty string reversed is itself, so `if text == "": return ""` (or `if not text`).
- Take the first letter off: `text[0]` and the rest `text[1:]`. Reverse the rest (trust it!), then where should the first letter go?
- `return reverse(text[1:]) + ______`
### list_sum
- Base case: an empty list adds up to 0.
- The total is the first number plus the total of the rest: `nums[0]` plus `list_sum(nums[1:])`.
### is_pal
- Base case: a string of length 0 or 1 is always a palindrome, so `if len(text) <= 1: return True`.
- If the first and last characters differ, it can't be a palindrome: `return False`.
- Otherwise the answer depends only on the middle part. `return is_pal(text[1:-1])`

--- solution
def countdown(n):
    if n == 0:
        return []
    return [n] + countdown(n - 1)


def power(base, exp):
    if exp == 0:
        return 1
    return base * power(base, exp - 1)


def reverse(text):
    if not text:
        return ""
    return reverse(text[1:]) + text[0]


def list_sum(nums):
    if not nums:
        return 0
    return nums[0] + list_sum(nums[1:])


def is_pal(text):
    if len(text) <= 1:
        return True
    if text[0] != text[-1]:
        return False
    return is_pal(text[1:-1])

--- notes
- Every solution has the same two-part shape: **base case first, then one line that trusts a smaller call.** If you can name the base case and the "smaller version", the code is nearly done.
- `reverse` puts the first letter at the **end**: `reverse("orge") + "f"`. Getting that order right is what makes recursion "click".
- These are practice versions. In real code you'd write `text[::-1]`, `sum(nums)` and `base ** exp`, because Python's built-ins are faster and can't hit the recursion limit. Recursion earns its keep on **nested** data, which is next.
- `is_pal` returns `False` as soon as the ends don't match, so it can stop early, just like a loop with an early return.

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
Write **four functions**. Each solves its problem by working on a smaller piece of it (see the lesson above).

**1. `sum_digits(n)`**
- **Takes:** a whole number 0 or more.
- **Returns:** the sum of its digits. It **must call itself** (be recursive); a test checks.
- **Examples:** `sum_digits(1234)` returns `10` (1 + 2 + 3 + 4), `sum_digits(7)` returns `7`.

**2. `flatten_deep(items)`**
- **Takes:** a list whose items may be lists, which may contain lists, and so on, to any depth.
- **Returns:** one flat list of all the non-list items, in order.
- **Examples:** `flatten_deep([1, [2, [3, [4]]], 5])` returns `[1, 2, 3, 4, 5]`, `flatten_deep([[], [[]], "ab"])` returns `["ab"]` (strings count as items, not lists).

**3. `depth(items)`**
- **Returns:** how deeply lists are nested. Something that isn't a list has depth `0`, an empty list has depth `1`, and a list's depth is 1 more than the deepest thing inside it.
- **Examples:** `depth([])` returns `1`, `depth([1, [2]])` returns `2`, `depth([[[]]])` returns `3`, `depth(5)` returns `0`.

**4. `stair_ways(n)`**
- **Takes:** a number of stairs, `n` (0 or more).
- **Returns:** how many different ways you can climb them taking **1 or 2 steps** at a time.
- **Examples:** `stair_ways(3)` returns `3` (1+1+1, 1+2, 2+1), `stair_ways(0)` returns `1` (one way: do nothing).
- It must answer `stair_ways(80)` in well under a second.

--- toolbox
### Is it a list? `isinstance(x, list)`

```python
print(isinstance([1], list), isinstance("ab", list))   # True False
```

### The last digit and the rest
`n % 10` is the last digit of `n`, and `n // 10` is everything before it.

```python
print(1234 % 10, 1234 // 10)   # 4 123
```

### `max()` of nothing: `default=`
`max()` of an empty sequence is an error, unless you say what to use instead.

```python
print(max([], default=0))   # 0
```

### Remembering answers: `@cache`
Put `@cache` (from `functools`) on the line above a `def`, and Python remembers the result for each argument. Calling the function again with the same argument returns the saved answer instantly. (Lines starting with `@` are *decorators*, covered in Going deeper.)

```python
from functools import cache

@cache
def slow_square(n):
    print("computing", n)
    return n * n

slow_square(4); slow_square(4)   # prints "computing 4" only once
```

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
### sum_digits
- Every recursive function needs a **base case**, an input simple enough to answer directly. Here: a single digit (`n < 10`) is its own digit sum.
- Otherwise, the digit sum is the last digit plus the digit sum of the rest: `n % 10` plus `sum_digits(n // 10)`.
- `if n < 10: return n`, then `return n % 10 + sum_digits(______)`
### flatten_deep
- Start with `flat = []` and loop over `items`.
- If an item is itself a list, flatten **that** list (call `flatten_deep(item)`) and add all of its results with `flat.extend(...)`.
- Otherwise it's a plain item: `flat.append(item)`. Return `flat` at the end.
### depth
- Base case first: `if not isinstance(items, list): return 0`.
- For a list: find the deepest item inside by calling `depth` on each one, then add 1 for this list itself.
- `return 1 + max((depth(item) for item in items), default=___)`. The `default` covers the empty list.
### stair_ways
- Think about the **last** move. You arrived at stair `n` either with a 1-step from stair `n-1` or with a 2-step from stair `n-2`.
- So the number of ways to reach `n` = the ways to reach `n-1` + the ways to reach `n-2`. Base case: `n <= 1` has exactly 1 way.
- That's `return stair_ways(n - 1) + stair_ways(n - 2)` after the base case, but it recomputes the same answers over and over and would take forever for 80.
- Add `from functools import cache` at the top of the file and `@cache` on the line above `def stair_ways(n):`. See the Toolbox.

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

=== c09a
title: Recursion on real data
kind: practice
level: 3
skills: recursion, nested dicts, isinstance, tree walking
returns: total_size, count_files, find_path, tree_lines, largest_file
summary: Walk a nested folder structure: sizes, counts, searching, printing a tree and finding the biggest file.

--- lesson
Recursion really shines on **nested** data, where you don't know in advance how deep things go: folders inside folders, comments with replies, JSON from an API, a family tree.

Here a **folder** is a dict. Each key is a name. Its value is either a **number** (a file and its size in KB) or **another dict** (a subfolder):

```python
DISK = {
    "notes.txt": 120,
    "photos": {
        "cat.jpg": 3000,
        "trip": {"a.jpg": 2000, "b.jpg": 2500},
    },
    "todo.md": 40,
}
print(DISK["photos"]["trip"]["b.jpg"])   # 2500
```

Every function below has the same shape: **loop over this folder's entries; handle a file directly; for a subfolder, call yourself and use the answer.** The base case is hidden in that shape: a folder with no subfolders never recurses.

--- task
Write **five recursive functions** that work on folders like `DISK` above.

**1. `total_size(folder)`**: **returns** the sum of all file sizes, at every depth. `total_size(DISK)` returns `7660`.

**2. `count_files(folder)`**: **returns** how many files there are in total (subfolders don't count as files). `count_files(DISK)` returns `5`.

**3. `find_path(folder, filename)`**
- **Returns:** the path to the first file with that name, with names joined by `"/"`, searching in the folder's order. Return `None` if it isn't anywhere.
- **Examples:** `find_path(DISK, "b.jpg")` returns `"photos/trip/b.jpg"`, `find_path(DISK, "todo.md")` returns `"todo.md"`, `find_path(DISK, "x.png")` returns `None`.

**4. `tree_lines(folder, depth=0)`**
- **Returns:** a list of text lines drawing the folder as a tree, in the folder's order:
  - a file is `"name (size)"`
  - a subfolder is `"name/"`, followed by its own lines
  - every line is indented by **2 spaces per level** of depth
- **Example:** `tree_lines(DISK)` returns `["notes.txt (120)", "photos/", "  cat.jpg (3000)", "  trip/", "    a.jpg (2000)", "    b.jpg (2500)", "todo.md (40)"]`

**5. `largest_file(folder)`**
- **Returns:** a tuple `(path, size)` for the biggest file anywhere, with the path written as in `find_path`. If several share the biggest size, return the first one found. An empty folder returns `None`.
- **Example:** `largest_file(DISK)` returns `("photos/cat.jpg", 3000)`.

--- toolbox
### File or folder? `isinstance`

```python
for name, value in {"a.txt": 5, "sub": {}}.items():
    print(name, isinstance(value, dict))   # a.txt False / sub True
```

### Building a path as you go down
Pass the path so far into the recursive call, or add the folder name to the front of whatever the call returns.

```python
print("photos" + "/" + "trip/b.jpg")   # photos/trip/b.jpg
```

### Adding a list's items to another list: `.extend`

```python
lines = ["a"]
lines.extend(["b", "c"])
print(lines)   # ['a', 'b', 'c']
```

### Comparing tuples by one part
`max(pairs, key=lambda p: p[1])` picks the pair whose second part is biggest, and keeps the first one on a tie.

```python
print(max([("a", 3), ("b", 9), ("c", 9)], key=lambda p: p[1]))   # ('b', 9)
```

--- starter
DISK = {
    "notes.txt": 120,
    "photos": {
        "cat.jpg": 3000,
        "trip": {"a.jpg": 2000, "b.jpg": 2500},
    },
    "todo.md": 40,
}


def total_size(folder):
    pass


def count_files(folder):
    pass


def find_path(folder, filename):
    pass


def tree_lines(folder, depth=0):
    pass


def largest_file(folder):
    pass


if __name__ == "__main__":
    print("\n".join(tree_lines(DISK)))

--- tests
import ast

DISK2 = {
    "notes.txt": 120,
    "photos": {"cat.jpg": 3000, "trip": {"a.jpg": 2000, "b.jpg": 2500}},
    "todo.md": 40,
}
DEEP = {"a": {"b": {"c": {"d": {"deep.bin": 7}}}}, "empty": {}}

def _calls_itself(name):
    fn = next((n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef) and n.name == name), None)
    return fn is not None and any(isinstance(c, ast.Call) and getattr(c.func, "id", "") == name for c in ast.walk(fn))

def test_total_size():
    """total_size() adds files at every depth"""
    expect(total_size(DISK2), 7660)
    expect(total_size(DEEP), 7)
    expect(total_size({}), 0)

def test_count_files():
    """count_files() counts files, not folders"""
    expect(count_files(DISK2), 5)
    expect(count_files(DEEP), 1)
    expect(count_files({"empty": {}}), 0)

def test_find_path():
    """find_path() builds the path to a file"""
    expect(find_path(DISK2, "b.jpg"), "photos/trip/b.jpg")
    expect(find_path(DISK2, "todo.md"), "todo.md")
    expect(find_path(DEEP, "deep.bin"), "a/b/c/d/deep.bin")
    expect(find_path(DISK2, "x.png"), None)

def test_tree_lines():
    """tree_lines() indents 2 spaces per level"""
    expect(tree_lines(DISK2), ["notes.txt (120)", "photos/", "  cat.jpg (3000)", "  trip/",
                              "    a.jpg (2000)", "    b.jpg (2500)", "todo.md (40)"])
    expect(tree_lines({"empty": {}}), ["empty/"])

def test_largest_file():
    """largest_file() finds the biggest file and its path"""
    expect(largest_file(DISK2), ("photos/cat.jpg", 3000))
    expect(largest_file(DEEP), ("a/b/c/d/deep.bin", 7))
    expect(largest_file({"x": 5, "y": 5}), ("x", 5))
    expect(largest_file({"empty": {}}), None)

def test_recursive():
    """the folder-walking functions call themselves"""
    for name in ["total_size", "count_files", "find_path", "tree_lines", "largest_file"]:
        check(_calls_itself(name), f"{name} should call itself to handle subfolders.")

--- hints
### total_size
- Start with `total = 0` and loop `for name, value in folder.items():`.
- A file (`not isinstance(value, dict)`) adds its size directly: `total += value`.
- A subfolder adds **its** total, which is exactly what `total_size(value)` returns. Trust it! Return `total` after the loop.
### count_files
- Same shape as `total_size`, but a file adds `1` instead of its size.
- A subfolder adds `count_files(______)`.
### find_path
- Loop over the entries. If `name == filename` and it's a file, the path is just `name`, so return it.
- If it's a subfolder, ask the subfolder: `found = find_path(value, filename)`. If that isn't `None`, the answer is this folder's name in front: `return name + "/" + found`.
- If the loop finishes without returning, it's not in here: `return None`.
### tree_lines
- Start with `lines = []` and `pad = "  " * depth`.
- File: `lines.append(f"{pad}{name} ({value})")`. Subfolder: append `f"{pad}{name}/"`, then add all of the subfolder's lines one level deeper: `lines.extend(tree_lines(value, depth + 1))`.
- Return `lines` after the loop.
### largest_file
- Keep `best = None` (meaning "nothing found yet"). For a file, the candidate is `(name, value)`. For a subfolder, the candidate is what `largest_file(value)` returns, with `name + "/"` added to the front of its path (skip it if it's `None`).
- Replace `best` only when it's `None` or the candidate's size is **strictly** bigger: `candidate[1] > best[1]`. "Strictly" keeps the first one on ties.
- Return `best` after the loop.

--- solution
DISK = {
    "notes.txt": 120,
    "photos": {
        "cat.jpg": 3000,
        "trip": {"a.jpg": 2000, "b.jpg": 2500},
    },
    "todo.md": 40,
}


def total_size(folder):
    total = 0
    for value in folder.values():
        total += total_size(value) if isinstance(value, dict) else value
    return total


def count_files(folder):
    count = 0
    for value in folder.values():
        count += count_files(value) if isinstance(value, dict) else 1
    return count


def find_path(folder, filename):
    for name, value in folder.items():
        if isinstance(value, dict):
            found = find_path(value, filename)
            if found is not None:
                return name + "/" + found
        elif name == filename:
            return name
    return None


def tree_lines(folder, depth=0):
    lines = []
    pad = "  " * depth
    for name, value in folder.items():
        if isinstance(value, dict):
            lines.append(f"{pad}{name}/")
            lines.extend(tree_lines(value, depth + 1))
        else:
            lines.append(f"{pad}{name} ({value})")
    return lines


def largest_file(folder):
    """(path, size) of the biggest file, first one on ties, or None if there are no files."""
    best = None
    for name, value in folder.items():
        if isinstance(value, dict):
            inner = largest_file(value)
            candidate = (name + "/" + inner[0], inner[1]) if inner else None
        else:
            candidate = (name, value)
        if candidate and (best is None or candidate[1] > best[1]):
            best = candidate
    return best


if __name__ == "__main__":
    print("\n".join(tree_lines(DISK)))

--- notes
- All five functions share one skeleton: **loop over entries → file: handle directly → folder: recurse and combine.** Learn the skeleton and you can answer almost any question about nested data.
- There's no explicit `if ...: return` base case at the top. The base case is a folder with **no subfolders**: the loop finishes without recursing. An empty dict is the smallest case of all.
- `find_path` and `largest_file` build the path on the way **back up**, putting each folder's name in front of the answer from below. `tree_lines` passes `depth` **down** instead. Both directions are common, so pick whichever keeps the code simplest.
- Real-world version: `pathlib.Path.iterdir()` and `os.walk()` walk real folders, and `json.load` gives you nested dicts and lists from APIs. The same skeleton works on all of them.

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
Write **four functions** that read and write text files. `path` may be given as a string or as a `Path`. Always use `encoding="utf-8"`.

**1. `save_lines(path, lines)`**
- **Does:** writes each item of `lines` to the file **on its own line**, each ending with `"\n"`. Creates any missing parent folders first. Replaces the file if it exists.
- **Returns:** nothing.
- **Example:** `save_lines("a/b/notes.txt", ["one", "two"])` creates the folders `a/b` and a file containing `"one\ntwo\n"`.

**2. `append_line(path, line)`**
- **Does:** adds `line` plus `"\n"` to the end of the file, creating the file if it doesn't exist.

**3. `load_lines(path)`**
- **Returns:** a list of the file's lines **without** their newline characters.
- **If** the file doesn't exist, returns `[]` instead of crashing.

**4. `count_file(path)`**
- **Returns:** `{"lines": ..., "words": ..., "chars": ...}`, where chars counts every character in the file, newlines included.
- **Example:** a file containing `"hello world\nbye\n"` gives `{"lines": 2, "words": 3, "chars": 16}`.

--- toolbox
### Accept a string or a Path
`Path(path)` works whether `path` is already a `Path` or just a string, so do it at the top of the function.

### Make missing folders

```python
from pathlib import Path
p = Path("a/b/notes.txt")
p.parent.mkdir(parents=True, exist_ok=True)   # creates a and a/b if needed; no error if they exist
```

### Splitting text into lines: `.splitlines()`

```python
print("one\ntwo\n".splitlines())   # ['one', 'two']
```

### Catching a missing file
Opening or reading a file that isn't there raises `FileNotFoundError`, which you can catch like any other error.

```python
from pathlib import Path
try:
    Path("nope.txt").read_text(encoding="utf-8")
except FileNotFoundError:
    print("no such file")
```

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
### save_lines
- Convert first: `path = Path(path)`. Then create the parent folder: `path.parent.mkdir(parents=True, exist_ok=True)`.
- Build the whole file text in one go: every line plus `"\n"`, joined together: `"".join(f"{line}\n" for line in lines)`.
- Write it with `path.write_text(text, encoding="utf-8")`.
### append_line
- Mode `"a"` means append: `with open(path, "a", encoding="utf-8") as f:`. `open()` creates the file if it's missing.
- Inside the `with` block: `f.write(line + "\n")`.
### load_lines
- Read the whole file with `Path(path).read_text(encoding="utf-8")` and turn it into a list with `.splitlines()`.
- Wrap that in `try:` and add `except FileNotFoundError: return []`.
### count_file
- Read the whole text once into a variable, `text`.
- Lines: `len(text.splitlines())`. Words: `len(text.split())`. Chars: `len(text)`.
- Return them in a dict with the keys `"lines"`, `"words"`, `"chars"`.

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
Write **three functions** using `Counter` and `defaultdict` from the lesson above.

**1. `group_by_first_letter(words)`**
- **Returns:** a plain `dict` mapping each **lowercase** first letter to a **sorted** list of the words that start with it. Group "Apple" and "avocado" together under `"a"`, but keep the words' original spelling.
- **Example:** `["banana", "Apple", "avocado", "blueberry"]` returns `{"b": ["banana", "blueberry"], "a": ["Apple", "avocado"]}`.

**2. `most_common_words(text, n)`**
- **Does:** lowercases the text, splits it on spaces, and strips these characters from the ends of each word: `. , ! ? ; : " ' ( )`. A word that becomes empty is ignored.
- **Returns:** the `n` most common words as a list of `(word, count)` tuples, most common first. Ties keep the order in which the words first appeared.
- **Example:** `most_common_words('The cat. The dog! "The" bird, the cat? A dog.', 3)` returns `[("the", 4), ("cat", 2), ("dog", 2)]`.

**3. `anagram_groups(words)`**
- **Does:** groups words that are anagrams of each other (same letters in a different order), ignoring case.
- **Returns:** a list of the groups that have **2 or more** words, each group a list of words in their original order, groups ordered by when their first word appeared.
- **Example:** `["listen", "google", "Silent", "enlist", "cat", "act"]` returns `[["listen", "Silent", "enlist"], ["cat", "act"]]`.

--- toolbox
### Turning a defaultdict into a plain dict
A `defaultdict` creates keys whenever you look one up. Converting to a normal dict at the end avoids surprises for whoever uses your result.

```python
from collections import defaultdict
groups = defaultdict(list)
groups["a"].append("ant")
print(dict(groups))   # {'a': ['ant']}
```

### Sorting the letters of a word
`sorted("silent")` gives a list of letters in order. `"".join(...)` turns it back into one string, and anagrams all produce the same result.

```python
print("".join(sorted("silent")), "".join(sorted("listen")))   # eilnst eilnst
```

### Dict values only: `.values()`

```python
print(list({"a": [1], "b": [2, 3]}.values()))   # [[1], [2, 3]]
```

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
### group_by_first_letter
- Make `groups = defaultdict(list)` and loop over the words.
- The group key is the lowercased first letter, `word[0].lower()`. Append the original `word` to that group.
- At the end, build a plain dict with each list sorted: `{letter: sorted(group) for letter, group in groups.items()}`.
### most_common_words
- Clean the words first: `words = [w.strip('.,!?;:"\'()') for w in text.lower().split()]`.
- Drop the empty ones: `[w for w in words if w]`.
- `Counter(cleaned_words).most_common(n)` returns exactly the list of `(word, count)` pairs you need, and keeps ties in first-seen order.
### anagram_groups
- Words are anagrams when their sorted letters match, so use that as a "canonical" key: `"".join(sorted(word.lower()))`.
- Group the words under that key with a `defaultdict(list)`, like in the first function.
- Return only the big-enough groups: `[group for group in groups.values() if len(group) >= ___]`.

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
An **inventory** is a dict that maps a product code (**sku**) to a dict of details: `{"A100": {"name": "Bolt", "qty": 120, "price": 0.15}}`. These functions **change the inventory you pass in** (they don't make a copy). Build it part by part.

**Part 1: `add_item(inv, sku, name, qty, price)`**
- **Does:** adds a new entry `inv[sku] = {"name": name, "qty": qty, "price": price}`.
- **Raises `ValueError`** if `sku` is already in the inventory, or if `qty` or `price` is negative.

**Part 2: `remove_stock(inv, sku, qty)`**
- **Does:** takes `qty` units away from that item's stock.
- **Returns:** the quantity left.
- **Raises** `KeyError` if the sku doesn't exist, and `ValueError` if `qty` is 0 or less or there isn't enough stock. A failed call must leave the stock **unchanged**.

**Part 3: `restock(inv, sku, qty)`**
- **Does:** adds `qty` units. **Returns** the new quantity. Raises the same errors as Part 2 for unknown skus and `qty` of 0 or less.

**Part 4: queries**
- `low_stock(inv, threshold=5)` **returns** a list of skus whose qty is **less than** `threshold`, ordered by qty (lowest first), ties by sku A→Z.
- `total_value(inv)` **returns** the total of qty × price over all items, rounded to 2 decimals (`0` for an empty inventory).

**Part 5: `report(inv)`**
- **Returns:** a list of lines, one per item in sku order, formatted as `f"{sku:<8}{name:<16}{qty:>5}{price:>9.2f}"`, plus a last line `f"{'TOTAL':<29}{value:>9.2f}"` with the total value.
- **Example line:** `"A100    Bolt              120     0.15"`

--- toolbox
### Reaching inside a nested dict

```python
inv = {"A100": {"name": "Bolt", "qty": 120}}
print(inv["A100"]["qty"])     # 120
inv["A100"]["qty"] -= 20      # change it in place
```

### Raising `KeyError` yourself

```python
inv = {"A100": {"qty": 5}}
sku = "Z9"
if sku not in inv:
    raise KeyError(f"unknown sku {sku!r}")   # KeyError: "unknown sku 'Z9'"
```

### Format-spec widths
`:<8` left-aligns in 8 characters, `:>5` right-aligns in 5, and `:>9.2f` right-aligns a number in 9 characters with 2 decimals.

```python
print(f"[{'A1':<4}][{7:>3}][{1.5:>6.2f}]")   # [A1  ][  7][  1.50]
```

### Sorting dict items
`sorted(inv.items())` gives `(sku, details)` pairs sorted by sku, because tuples compare their first item first.

### Little helper functions
A function whose name starts with `_` is a "private" helper for use inside this file. Helpers stop you writing the same checks twice.

```python
def _positive(qty):
    if qty <= 0:
        raise ValueError("quantity must be positive")
```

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
### Part 1: add_item
- Check before you change anything. Is the sku already a key? `if sku in inv: raise ValueError(...)`.
- Then the negatives: `if qty < 0 or price < 0: raise ValueError(...)`.
- If both checks pass, store the details dict under `inv[sku]`. Nothing needs to be returned.
### Part 2: remove_stock
- Look the item up safely: if `sku not in inv`, raise `KeyError`. Otherwise `item = inv[sku]`.
- Validate `qty` (0 or less → `ValueError`) and the stock (`qty > item["qty"]` → `ValueError`) **before** subtracting, so a failed call changes nothing.
- Then `item["qty"] -= qty` and `return item["qty"]`.
### Part 3: restock
- It's Part 2 without the "enough stock" check, and with `+=` instead of `-=`.
- If you wrote the sku and quantity checks as helper functions (`_require(inv, sku)`, `_positive(qty)`), both parts can share them.
### Part 4: queries
- `low_stock`: collect the matching skus first: `[sku for sku, item in inv.items() if item["qty"] < threshold]`.
- Sort them by `(qty, sku)`: `sorted(low, key=lambda sku: (inv[sku]["qty"], ____))`.
- `total_value`: `round(sum(item["qty"] * item["price"] for item in inv.values()), 2)`.
### Part 5: report
- Loop over `sorted(inv.items())` to get `sku, item` pairs in sku order.
- Each line is the f-string from the task, using `item['name']`, `item['qty']` and `item['price']`. Inside an f-string, use single quotes for the dict keys.
- After the loop, append the TOTAL line using your `total_value(inv)`, and return the list.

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
All dates are strings in the form `"YYYY-MM-DD"`, like `"2026-12-07"`. Write **four functions**.

**1. `days_until(target, today)`**
- **Returns:** how many days from `today` until `target`, as a whole number. It's negative if `target` is in the past.
- **Examples:** `days_until("2026-12-25", "2026-12-07")` returns `18`, `days_until("2026-12-01", "2026-12-07")` returns `-6`.

**2. `age_on(birthdate, on)`**
- **Returns:** a person's age in whole years on the date `on`. On their birthday itself they're already the new age.
- **Examples:** `age_on("1990-12-08", "2026-12-07")` returns `35` (birthday is tomorrow), `age_on("1990-12-07", "2026-12-07")` returns `36`.

**3. `weekday_name(day)`**
- **Returns:** the day of the week as a word: `weekday_name("2026-12-07")` returns `"Monday"`.

**4. `add_business_days(start, n)`**
- **Does:** moves forward `n` **weekdays** from `start`, skipping Saturdays and Sundays.
- **Returns:** the resulting date as a `"YYYY-MM-DD"` string. `n = 0` returns `start` unchanged.
- **Example:** `add_business_days("2026-12-04", 1)` returns `"2026-12-07"` (a Friday plus one business day is the following Monday).

--- toolbox
### Text to date and back

```python
from datetime import date
d = date.fromisoformat("2026-12-07")
print(d.year, d.month, d.day)   # 2026 12 7
print(d.isoformat())            # 2026-12-07
```

### Days between two dates: `.days`
Subtracting dates gives a `timedelta`, and its `.days` is the whole number of days.

```python
from datetime import date
print((date(2026, 12, 25) - date(2026, 12, 7)).days)   # 18
```

### Weekday number and name
`d.weekday()` is 0 for Monday up to 6 for Sunday, so weekdays are the ones below 5. `d.strftime("%A")` gives the name.

```python
from datetime import date
d = date(2026, 12, 7)
print(d.weekday(), d.strftime("%A"))   # 0 Monday
```

### One day later: `timedelta(days=1)`

```python
from datetime import date, timedelta
print(date(2026, 12, 31) + timedelta(days=1))   # 2027-01-01
```

### Comparing (month, day) pairs
Tuples compare item by item, which is perfect for "has the birthday happened yet this year?".

```python
print((3, 5) < (12, 7), (12, 8) < (12, 7))   # True False
```

`True` and `False` also count as 1 and 0 in arithmetic: `10 - True` is `9`.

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
### days_until
- Turn both strings into dates with `date.fromisoformat(...)`.
- Subtract `target - today` and take `.days` from the result.
### age_on
- Parse both dates. The basic age is `on.year - born.year`.
- But if the birthday hasn't happened yet in that year, they're one year younger. Compare `(on.month, on.day) < (born.month, born.day)`.
- `return day.year - born.year - (1 if before_birthday else 0)`, or just subtract the bool, since `True` counts as 1.
### weekday_name
- Parse the date, then `.strftime("%A")`.
### add_business_days
- Parse `start`, then step forward one day at a time while you still have business days to use: `while n > 0:`.
- Each step: `day += timedelta(days=1)`. Only count it if it's a weekday: `if day.weekday() < 5: n -= 1`.
- When the loop ends, `return day.isoformat()`.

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
Build a small cipher kit, one part at a time.

**Part 1: `caesar(text, shift)`**
- **Does:** shifts every English letter `shift` places along the alphabet, wrapping around from z to a. Uppercase stays uppercase and lowercase stays lowercase. Anything else (spaces, punctuation, digits, accented letters) is left unchanged. A **negative** shift moves backwards, which decodes.
- **Returns:** the new text.
- **Examples:** `caesar("Hello, World!", 3)` returns `"Khoor, Zruog!"`, `caesar("xyz", 3)` returns `"abc"`, `caesar("Khoor", -3)` returns `"Hello"`.

**Part 2: `crack(ciphertext, wordlist)`**
- **Takes:** encrypted text, and a set of known lowercase English words.
- **Does:** tries decoding with every shift from 0 to 25. For each attempt, it counts how many of the decoded words are in `wordlist`, after lowercasing them and stripping `. , ! ? ; :` from their ends.
- **Returns:** a tuple `(shift, plaintext)` for the shift with the most known words, where `shift` is the one originally used to encrypt. On a tie, the smallest shift wins.
- **Example:** `crack(caesar("Attack at dawn!", 11), words)` returns `(11, "Attack at dawn!")`.

**Part 3: `transliterate(text)`**
- **Does:** converts Russian Cyrillic letters to Latin ones using the `RU` dict in the starter, which has lowercase letters only.
  - An **uppercase** Cyrillic letter becomes its table value with the **first letter capitalized**: `Ж` → `Zh`, `Щ` → `Shch`.
  - `ъ` and `ь` map to `""`, so they disappear.
  - Characters that aren't in the table (Latin letters, digits, punctuation, spaces) are kept as they are.
- **Returns:** the converted text.
- **Examples:** `transliterate("Привет, мир!")` returns `"Privet, mir!"`, `transliterate("Жёлтый Щит")` returns `"Zhyoltyy Shchit"`.

--- toolbox
### Letters are numbers underneath: `ord()` and `chr()`
`ord(ch)` gives a character's number and `chr(n)` turns a number back into a character. Lowercase a–z are 97–122 and uppercase A–Z are 65–90.

```python
print(ord("a"), ord("c"), chr(100))   # 97 99 d
```

### Wrapping around with `%`
`% 26` keeps any number in the range 0–25, so stepping past z lands back at a. It works for negative numbers too.

```python
print((25 + 3) % 26, (0 - 3) % 26)   # 2 23
```

### Is it uppercase? `.isupper()`, and `.capitalize()`

```python
print("Ж".isupper(), "zh".capitalize())   # True Zh
```

### Looking something up that might be missing: `dict.get`
`d.get(key)` returns `None` when the key isn't there, instead of raising an error. Careful: `""` is a real value, so check with `is None`, not just `if not ...`.

```python
RU = {"ь": "", "а": "a"}
print(RU.get("а"), repr(RU.get("ь")), RU.get("Q"))   # a '' None
```

### Pick the best option: `max(range(26), key=score)`
This tries every number 0–25 and returns the one where `score(number)` is highest. On a tie it keeps the first, which is the smallest.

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
### Part 1: caesar
- Handle one character at a time. A helper `_shift_char(ch, shift)` that returns the shifted character keeps it simple; then `caesar` is `"".join(_shift_char(ch, shift) for ch in text)`.
- In the helper: if `ch` is between `"a"` and `"z"` (`"a" <= ch <= "z"`), the base is `ord("a")`; between `"A"` and `"Z"`, the base is `ord("A")`; otherwise return `ch` unchanged.
- To shift: turn the letter into 0–25 (`ord(ch) - base`), add `shift`, wrap with `% 26`, then turn it back: `chr((ord(ch) - base + shift) % 26 + base)`.
### Part 2: crack
- Write a small function `score(shift)` that decodes with `caesar(ciphertext, -shift)` and counts known words.
- Counting: `sum(w.strip(".,!?;:").lower() in wordlist for w in decoded.split())`. Each `True` counts as 1.
- `best = max(range(26), key=score)`, then `return best, caesar(ciphertext, -best)`.
### Part 3: transliterate
- Loop over the characters and collect the results in a list, then `"".join` it at the end.
- Look up each character in lowercase: `latin = RU.get(ch.lower())`. If that's `None`, the character isn't Cyrillic, so keep `ch` as it is.
- Otherwise add `latin.capitalize()` if `ch.isupper()`, else plain `latin`.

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
