# Python Forge glossary
#
# One entry per "## term". Optional lines:
#   cat:   group shown on the Glossary page
#   match: words to underline in normal text (case-insensitive, whole words, comma-separated; - for none)
#   code:  names to underline inside `inline code` (exact case)
#   eg:    a one-line example, shown as code
# Everything else is the definition (Markdown inline: `code`, **bold**).
# If match/code are both missing, the term itself is matched in text.

## variable
cat: Basics
match: variable, variables
A name that points at a value so you can use it later. `x = 5` attaches the name `x` to the value `5`.
eg: score = 10

## value
cat: Basics
match: -
A piece of data your program works with: a number, some text, a list, `None`, and so on. Every value has a type.

## type
cat: Basics
match: type, types, data type
code: type
The kind of a value, which decides what you can do with it: `int`, `str`, `list` and so on. `type(x)` tells you a value's type.
eg: type("hi")   # <class 'str'>

## dynamic typing
cat: Basics
match: dynamic typing, dynamically typed
Python checks types while the program runs, and a name can point at different types over time. Values have types; names don't.

## assignment
cat: Basics
match: assignment, assign, assigning, assigned, reassign, reassigning
Giving a name a value with `=`. Assigning again moves the name to the new value.
eg: total = 0

## expression
cat: Basics
match: expression, expressions
Any piece of code that produces a value, like `2 + 3`, `name.upper()` or `x > 5`.

## statement
cat: Basics
match: statement, statements
A complete instruction that does something, like an assignment, an `if` block or a `return`. Expressions produce values; statements perform actions.

## operator
cat: Basics
match: operator, operators, operand, operands
A symbol that does an operation on values (the operands): `+`, `-`, `*`, `/`, `==`, `and`, `in`…

## keyword
cat: Basics
match: keyword, keywords, reserved word
A word Python reserves for its own grammar, like `if`, `for`, `def`, `class` or `return`. You can't use one as a variable name.

## built-in
cat: Basics
match: built-in, built-ins, builtin, builtins
A function or type that's always available without importing anything, like `print`, `len`, `range`, `int` or `list`.

## snake_case
cat: Basics
match: snake_case, snake case
code: snake_case
The naming style for Python variables and functions: all lowercase, words joined by underscores.
eg: max_retries = 3

## CapWords
cat: Basics
match: CapWords, CamelCase, PascalCase
The naming style for Python classes: each word capitalized, no underscores.
eg: class BankAccount: ...

## constant
cat: Basics
match: constant, constants
A value that's meant never to change. Python doesn't enforce it; writing the name in `ALL_CAPS` signals "don't reassign this".
eg: MAX_SIZE = 100

## comment
cat: Basics
match: comment, comments
Text after `#` that Python ignores. It's there to explain the code to humans.
eg: # this line is ignored

## indentation
cat: Basics
match: indentation, indent, indented, dedent, indents
The spaces at the start of a line. Python uses indentation (4 spaces by convention) to group code into blocks, so it changes what your code means.

## block
cat: Basics
match: block, blocks, code block
Lines indented under a line ending in `:` (like `if`, `for` or `def`). They run together as one unit.

## syntax
cat: Basics
match: syntax
The grammar rules of the language. Breaking them gives a `SyntaxError` before anything runs.

## literal
cat: Basics
match: literal, literals
A value written directly in code, like `42`, `"hi"`, `[1, 2]` or `True`.

## int
cat: Types and values
match: integer, integers
code: int
A whole number, like `7`, `-3` or `1_000_000`. Python ints can be as big as you like.

## float
cat: Types and values
match: float, floats, floating-point, floating point
code: float
A number with a decimal point, like `3.14`. Floats are approximate: `0.1 + 0.2` is `0.30000000000000004`.

## str
cat: Types and values
match: string, strings
code: str
Text. Written in quotes, and it can't be changed in place (immutable). `str(5)` turns a value into text.
eg: name = "Ada"

## bool
cat: Types and values
match: boolean, booleans
code: bool, True, False
A true-or-false value: `True` or `False`. Comparisons like `x > 5` produce bools.

## None
cat: Types and values
code: None, NoneType
Python's "no value here" value. Functions without a `return` give back `None`. Check for it with `is None`.

## truthy
cat: Types and values
match: truthy, falsy, truthiness
Every value counts as true or false in an `if`. Falsy values: `False`, `None`, `0`, `0.0`, `""` and empty collections. Everything else is truthy.
eg: if items:   # means "if the list isn't empty"

## mutable
cat: Types and values
match: mutable, mutability, mutate, mutates, mutating, mutated, mutation
Can be changed in place after it's created. Lists, dicts and sets are mutable.

## immutable
cat: Types and values
match: immutable, immutability
Can't be changed after it's created; "changes" make a new value instead. Numbers, strings and tuples are immutable.

## hashable
cat: Types and values
match: hashable, hash
Has a fixed hash value, so it can be a dict key or go in a set. Immutable built-ins (str, int, tuple of hashables) are hashable; lists and dicts aren't.

## type conversion
cat: Types and values
match: type conversion, convert, conversion, casting
Turning a value into another type with functions like `int()`, `float()`, `str()`, `list()` or `bool()`.
eg: int("42")   # 42

## sentinel
cat: Types and values
match: sentinel
A unique placeholder object (often `object()`) that means "no value", used when `None` is itself a valid value.
eg: _MISSING = object()

## list
cat: Collections
match: lists
code: list
An ordered, changeable collection, written with square brackets. Items can be any type.
eg: nums = [3, 1, 2]

## tuple
cat: Collections
match: tuple, tuples
code: tuple
An ordered group of values that can't be changed after it's made. Written with parentheses (a one-item tuple needs a comma: `(5,)`).
eg: point = (3, 4)

## dict
cat: Collections
match: dictionary, dictionaries, dicts, dict
code: dict
A collection of **key → value** pairs, written with braces. Look values up by key. Keeps insertion order.
eg: ages = {"ada": 36, "alan": 41}

## key
cat: Collections
match: dict key, dict keys
The lookup label in a dict. Keys must be hashable and are unique. (A `key=` function in sorting is different; see "key function".)

## set
cat: Collections
match: sets
code: set
An unordered collection with no duplicates. Very fast `in` checks. `{}` is an empty dict, so use `set()` for an empty set.
eg: tags = {"py", "web"}

## collection
cat: Collections
match: collection, collections, container, containers
Any value that holds other values: lists, tuples, dicts, sets and strings.

## sequence
cat: Collections
match: sequence, sequences
An ordered collection you can index by position: lists, tuples, strings and ranges.

## index
cat: Collections
match: index, indexes, indices, indexing, indexed
The position of an item in a sequence, counting from 0. Negative indexes count from the end: `-1` is the last item.
eg: "Python"[0]   # 'P'

## slicing
cat: Collections
match: slice, slices, slicing, sliced
Taking part of a sequence with `[start:stop:step]`. The stop position is excluded.
eg: "Python"[1:4]   # 'yth'

## unpacking
cat: Collections
match: unpacking, unpack, unpacks, unpacked, packing
Splitting a sequence into separate names in one step. `*` and `**` also unpack into function arguments.
eg: x, y = (3, 4)

## aliasing
cat: Collections
match: aliasing, alias, aliases
Two names pointing at the same object. Changing it through one name shows through the other. Use `.copy()` for a separate object.
eg: b = a   # not a copy!

## shallow copy
cat: Collections
match: shallow copy, copy
A new outer collection that still shares the same inner objects. `list(a)`, `a[:]` and `a.copy()` make shallow copies.

## comprehension
cat: Collections
match: comprehension, comprehensions, list comprehension, dict comprehension, set comprehension
A one-line way to build a list, dict or set from another iterable, optionally filtering.
eg: [n * n for n in nums if n > 0]

## generator expression
cat: Iteration
match: generator expression, generator expressions
Like a list comprehension in `( )` instead of `[ ]`: it produces values one at a time instead of building a list.
eg: sum(n * n for n in nums)

## if statement
cat: Control flow
match: conditional, conditionals, condition, conditions, branch, branches
code: if, elif, else
Runs a block only when a condition is true. `elif` checks another condition, and `else` catches everything left.

## conditional expression
cat: Control flow
match: conditional expression, ternary
A one-line choice between two values: `a if condition else b`.
eg: label = "even" if n % 2 == 0 else "odd"

## loop
cat: Control flow
match: loop, loops, looping, iterate over
Repeating a block of code. `for` walks over items; `while` repeats while a condition stays true.

## for loop
cat: Control flow
match: for loop, for loops
code: for
Runs a block once for each item in an iterable.
eg: for name in names: print(name)

## while loop
cat: Control flow
match: while loop, while loops
code: while
Repeats a block as long as its condition is true. Make sure something eventually makes it false, or it never ends.

## break
cat: Control flow
code: break
Leaves the nearest loop immediately.

## continue
cat: Control flow
code: continue
Skips the rest of this loop pass and moves on to the next item.

## loop else
cat: Control flow
match: loop else, loop's else
An `else` block attached to a loop. It runs only if the loop finished without `break`, which is handy for searches.

## short-circuit
cat: Control flow
match: short-circuit, short-circuits, short-circuiting
`and` / `or` stop as soon as the answer is known and return that operand. `name or "anonymous"` gives the fallback when `name` is empty.

## guard clause
cat: Control flow
match: guard clause, guard clauses, early return
Checking for a bad or special case at the top of a function and returning (or raising) right away, so the main code isn't deeply nested.

## infinite loop
cat: Control flow
match: infinite loop, infinite loops, endless loop
A loop whose condition never becomes false, so it never ends. Python Forge stops runs after 10 seconds.

## function
cat: Functions
match: function, functions
A named, reusable block of code. You **define** it with `def`, then **call** it with parentheses.
eg: def greet(name): return f"hi {name}"

## def
cat: Functions
code: def
The keyword that defines a function.

## call
cat: Functions
match: function call, function calls, invoke, invoked
Running a function by writing its name with parentheses and any arguments.
eg: greet("Ada")

## parameter
cat: Functions
match: parameter, parameters, param, params
A name in a function's definition that receives a value when it's called. In `def greet(name)`, `name` is a parameter.

## argument
cat: Functions
match: argument, arguments
The actual value passed to a function when calling it. In `greet("Ada")`, `"Ada"` is the argument.

## positional argument
cat: Functions
match: positional argument, positional arguments, positional, positionally
An argument matched to a parameter by its position in the call.

## keyword argument
cat: Functions
match: keyword argument, keyword arguments, kwargs, by keyword
An argument passed as `name=value`, matched by name instead of position.
eg: greet("Ada", greeting="Hi")

## default argument
cat: Functions
match: default argument, default arguments, default value, default values, defaults
A value a parameter uses when the caller doesn't pass one. Defaults are created **once**, when `def` runs.
eg: def greet(name, greeting="Hello"): ...

## mutable default
cat: Functions
match: mutable default, mutable defaults, mutable default argument
A list/dict/set used as a default value. It's shared by every call, so changes pile up. Use `None` and create it inside.

## *args
cat: Functions
code: args
`*args` in a definition collects any extra positional arguments into a tuple.
eg: def total(*nums): return sum(nums)

## **kwargs
cat: Functions
code: kwargs
`**kwargs` in a definition collects any extra keyword arguments into a dict.

## return
cat: Functions
match: returns, returned, return value, return values
code: return
Ends a function and hands a value back to the caller. `print` only shows text; `return` gives the value to code.

## print vs return
cat: Functions
match: print vs return, return vs print
`print()` displays text for a human. `return` hands a value back to the code that called the function. Tests check returned values.

## scope
cat: Functions
match: scope, scopes, LEGB
Where a name is visible. Python looks names up Local → Enclosing function → Global → Built-in (LEGB).

## local variable
cat: Functions
match: local, locals, local variable, local variables
A name assigned inside a function. It only exists while that function runs.

## global
cat: Functions
match: global variable, global variables, module-level
code: global
A name defined at the top level of a module. The `global` keyword lets a function reassign one, which is usually best avoided.

## nonlocal
cat: Functions
code: nonlocal
Lets an inner function reassign a variable from the function around it.

## lambda
cat: Functions
match: lambda, lambdas, anonymous function
code: lambda
A tiny unnamed function written in one expression. Handy as a `key=` for sorting.
eg: sorted(words, key=lambda w: len(w))

## docstring
cat: Functions
match: docstring, docstrings
A string as the first line of a function, class or module that describes it. `help()` and editors show it.
eg: def area(r): """Area of a circle of radius r."""

## type hint
cat: Functions
match: type hint, type hints, annotation, annotations, annotate, annotated
Notes about expected types, like `def f(x: int) -> str:`. Python doesn't enforce them; editors and tools like mypy check them.

## first-class function
cat: Functions
match: first-class, functions are values, functions are objects
Functions are values: you can store them in variables, pass them to other functions and return them.

## closure
cat: Functions
match: closure, closures, closes over, closed over
An inner function that remembers variables from the function it was created in, even after that function has returned.

## decorator
cat: Functions
match: decorator, decorators, decorate, decorated, decorating
A function that wraps another function to add behavior. `@deco` above a `def` means `func = deco(func)`.
eg: @functools.cache

## decorator factory
cat: Functions
match: decorator factory, decorator factories
A function that *returns* a decorator, so the decorator can take arguments.
eg: @retry(times=3)

## wrapper
cat: Functions
match: wrapper, wrappers, wraps
code: wrapper
The inner function a decorator returns. It calls the original function and adds something around it.

## recursion
cat: Functions
match: recursion, recursive, recursively
A function that calls itself on a smaller piece of the problem, with a base case that stops it.

## base case
cat: Functions
match: base case, base cases
The simple input where a recursive function returns directly instead of calling itself again. Without one, recursion never stops.

## memoization
cat: Functions
match: memoization, memoize, memoizing, caching, cached
Remembering a function's results for inputs it has seen, so repeated calls are instant.
eg: @functools.cache

## callback
cat: Functions
match: callback, callbacks, handler, handlers
code: handler
A function you hand to other code so it can call it later, for example when an event happens.

## pure function
cat: Functions
match: side effect, side effects, pure function
A side effect is anything a function does besides returning a value: printing, changing a global, writing a file. Pure functions have none, which makes them easy to test.

## method
cat: Classes and objects
match: method, methods
A function that belongs to an object, called with a dot: `"hi".upper()`, `nums.append(4)`.

## attribute
cat: Classes and objects
match: attribute, attributes
A value stored on an object, reached with a dot: `rex.name`.

## object
cat: Classes and objects
code: object
Any value in Python: numbers, strings, lists, functions and instances of your classes are all objects.

## class
cat: Classes and objects
match: class, classes
code: class
A blueprint for making objects that bundle data (attributes) with behavior (methods).
eg: class Dog: ...

## instance
cat: Classes and objects
match: instance, instances, instantiate, instantiated
One object made from a class. `rex = Dog("Rex")` makes an instance of `Dog`.

## self
cat: Classes and objects
code: self
The first parameter of a method: the instance the method was called on. `rex.learn("sit")` passes `rex` as `self`.

## __init__
cat: Classes and objects
match: constructor, constructors, initializer
code: __init__
The method that sets up a new instance. Python calls it when you write `ClassName(...)`.

## class attribute
cat: Classes and objects
match: class attribute, class attributes
An attribute defined on the class itself, shared by every instance.

## instance attribute
cat: Classes and objects
match: instance attribute, instance attributes
An attribute stored on one particular instance, usually set in `__init__` with `self.name = ...`.

## inheritance
cat: Classes and objects
match: inheritance, inherit, inherits, inherited, subclass, subclasses, subclassing, superclass, parent class, child class, base class
Making a new class (subclass) from an existing one (base class). It gets the parent's methods and can override or add its own.
eg: class Square(Rectangle): ...

## super()
cat: Classes and objects
code: super
Calls the parent class's version of a method, most often `super().__init__(...)`.

## override
cat: Classes and objects
match: override, overrides, overriding, overridden
A subclass defining a method with the same name as its parent's, replacing it.

## polymorphism
cat: Classes and objects
match: polymorphism, polymorphic
Different classes providing the same method, so one piece of code can work with any of them.

## duck typing
cat: Classes and objects
match: duck typing
"If it walks like a duck…": code calls the methods it needs without checking the exact type.

## abstract class
cat: Classes and objects
match: abstract class, abstract base class, abstract method, abstract methods
code: ABC, abstractmethod
A base class that can't be used directly; subclasses must fill in its `@abstractmethod`s.

## encapsulation
cat: Classes and objects
match: encapsulation
Keeping an object's internal details hidden behind its methods. In Python a leading underscore (`_balance`) means "internal, please don't touch".

## property
cat: Classes and objects
match: property, properties
code: property
A method used like an attribute with `@property`. Without a setter it's read-only.
eg: acct.balance   # no () needed

## staticmethod
cat: Classes and objects
match: static method, static methods
code: staticmethod
A method that doesn't use `self` or the class; it just lives on the class for organization.

## classmethod
cat: Classes and objects
match: class method, class methods, alternative constructor, alternative constructors
code: classmethod, cls
A method that receives the class (`cls`) instead of an instance. Often used as an alternative constructor like `from_json`.

## dunder method
cat: Classes and objects
match: dunder, dunders, dunder method, dunder methods, magic method, magic methods, special method
Methods named with double underscores, like `__init__` or `__add__`. Python calls them for built-in operations (`+`, `len()`, `for`…).

## __repr__
cat: Classes and objects
code: __repr__, repr
The developer-facing text for an object (`repr(x)`), ideally looking like the code that would recreate it.

## __str__
cat: Classes and objects
code: __str__
The user-facing text for an object, used by `print()` and `str()`. Falls back to `__repr__`.

## __eq__
cat: Classes and objects
code: __eq__
Defines what `==` means for your objects.

## operator overloading
cat: Classes and objects
match: operator overloading, overloading, overload
Defining dunder methods like `__add__` or `__mul__` so operators like `+` and `*` work with your objects.

## NotImplemented
cat: Classes and objects
code: NotImplemented
A special value an operator method returns to say "I can't handle that type", so Python tries the other operand or raises `TypeError`.

## dataclass
cat: Classes and objects
match: dataclass, dataclasses
code: dataclass, dataclasses
A decorator that writes `__init__`, `__repr__` and `__eq__` for a class from its field list.
eg: @dataclass class Point: x: int; y: int

## frozen
cat: Classes and objects
code: frozen
`@dataclass(frozen=True)` makes instances immutable (and hashable).

## field
cat: Classes and objects
code: field, default_factory
`field(default_factory=list)` gives each dataclass instance its own fresh default instead of a shared one.

## iterable
cat: Iteration
match: iterable, iterables
code: iterable
Anything you can loop over with `for`: lists, strings, dicts, files, generators…

## iterator
cat: Iteration
match: iterator, iterators, iterator protocol
An object that hands out items one at a time with `next()` and is used up after one pass. `iter(x)` gets one.

## iteration
cat: Iteration
match: iteration, iterate, iterates, iterating
Going through items one by one, usually with a `for` loop.

## generator
cat: Iteration
match: generator, generators, generator function, generator functions
A function that uses `yield` to produce values lazily, one at a time, pausing in between.

## yield
cat: Iteration
code: yield
Like `return`, but the function pauses and resumes from that spot on the next `next()`.

## lazy evaluation
cat: Iteration
match: lazy, lazily, laziness, lazy evaluation
Computing values only when they're asked for, instead of all up front. Saves memory and allows infinite sequences.

## StopIteration
cat: Iteration
code: StopIteration
The signal an iterator raises when it has no more items. `for` loops handle it for you.

## range
cat: Iteration
code: range
A built-in that produces a sequence of numbers: `range(5)` is 0–4, `range(2, 10, 3)` is 2, 5, 8.

## enumerate
cat: Iteration
code: enumerate
Loops over items **and** their positions at the same time.
eg: for i, name in enumerate(names, start=1): ...

## zip
cat: Iteration
code: zip
Pairs up items from several iterables, stopping at the shortest.
eg: for a, b in zip(xs, ys): ...

## any / all
cat: Iteration
code: any, all
`any(...)` is True if at least one item is truthy; `all(...)` is True if every item is.

## sorted
cat: Iteration
code: sorted, sort
`sorted(x)` returns a new sorted list. `list.sort()` sorts the list in place and returns `None`.

## key function
cat: Iteration
match: key function, key functions, sort key, sort keys
A function passed as `key=` to `sorted`, `min` or `max`. Items are compared by what it returns.
eg: sorted(words, key=len)

## stable sort
cat: Iteration
match: stable, stable sort
Items that compare equal keep their original order. Python's sort is stable.

## exception
cat: Errors
match: exception, exceptions
An error object that interrupts normal flow. You can catch it with `try/except` or let it stop the program.

## traceback
cat: Errors
match: traceback, tracebacks, stack trace
The report Python prints when an exception isn't caught: which lines ran, ending with the error and its message.

## raise
cat: Errors
match: raises, raised, raising
code: raise
Signals an error on purpose.
eg: raise ValueError("amount must be positive")

## try / except
cat: Errors
match: catch, catches, caught, catching
code: try, except
Runs code in `try`; if a matching exception happens, the `except` block handles it instead of crashing.

## finally
cat: Errors
code: finally
A block after `try` that always runs, error or not. Used for cleanup.

## bare except
cat: Errors
match: bare except
`except:` with no error type. It catches everything, including typos and Ctrl+C, so it hides real bugs.

## custom exception
cat: Errors
match: custom exception, custom exceptions
Your own error class, made by subclassing an existing one.
eg: class ConfigError(ValueError): ...

## EAFP
cat: Errors
match: EAFP, LBYL
"Easier to ask forgiveness than permission": try the operation and handle the error, instead of checking everything first (LBYL, "look before you leap").

## ValueError
cat: Errors
code: ValueError
Raised when a value has the right type but a bad content, like `int("abc")`.

## TypeError
cat: Errors
code: TypeError
Raised when a value is the wrong type for an operation, like `"a" + 1`.

## KeyError
cat: Errors
code: KeyError
Raised when a dict doesn't have the key you asked for. Use `.get()` to avoid it.

## IndexError
cat: Errors
code: IndexError
Raised when a sequence index is out of range, like `[1, 2][5]`.

## NameError
cat: Errors
code: NameError
Raised when you use a name that hasn't been defined, often a typo.

## AttributeError
cat: Errors
code: AttributeError
Raised when an object doesn't have the attribute or method you asked for.

## ZeroDivisionError
cat: Errors
code: ZeroDivisionError
Raised when dividing by zero.

## FileNotFoundError
cat: Errors
code: FileNotFoundError
Raised when you try to open a file that doesn't exist.

## SyntaxError
cat: Errors
code: SyntaxError
Raised when code breaks Python's grammar, before any of it runs.

## RecursionError
cat: Errors
code: RecursionError
Raised when functions call themselves too deeply (about 1000 levels), usually a missing base case.

## Exception (base class)
cat: Errors
code: Exception
The base class of almost all errors. `except Exception:` catches nearly everything, so use it sparingly.

## assert
cat: Testing
match: assertion, assertions
code: assert, AssertionError
`assert condition, "message"` raises `AssertionError` if the condition is false. The basic building block of tests.

## test
cat: Testing
match: unit test, unit tests, automated tests, tests
Code that runs your code and checks the results automatically, so you know it works and stays working.

## edge case
cat: Testing
match: edge case, edge cases, corner case, corner cases
An unusual input at the limits: empty lists, zero, negatives, one item, very large values. Where bugs hide.

## pytest
cat: Testing
code: pytest
The most popular Python testing tool. It finds `test_*` functions and runs them with readable failure output.

## mutation testing
cat: Testing
match: mutation testing
Deliberately breaking code in small ways to check that your tests notice.

## module
cat: Modules and tools
match: module, modules
Any `.py` file. You `import` it to use its functions and classes.

## package
cat: Modules and tools
match: package, packages
A folder of modules, or a library installed with pip.

## import
cat: Modules and tools
match: imports, importing, imported
code: import, from
Loads a module so you can use it.
eg: from collections import Counter

## __name__
cat: Modules and tools
code: __name__, __main__
Holds `"__main__"` when a file is run directly and the module name when imported. `if __name__ == "__main__":` runs demo code only when the file is the program.

## standard library
cat: Modules and tools
match: standard library, stdlib, batteries included
The modules that come with Python: `math`, `datetime`, `json`, `re`, `collections` and many more.

## pip
cat: Modules and tools
match: PyPI
code: pip
The tool that installs third-party packages from PyPI (the Python Package Index).
eg: pip install pytest

## virtual environment
cat: Modules and tools
match: virtual environment, virtual environments, venv
code: venv
A private folder of packages for one project, so projects don't clash.
eg: python -m venv .venv

## linter
cat: Modules and tools
match: linter, linters, lint
A tool that reads your code without running it and flags likely bugs and style issues. Python Forge's Review button is one.

## Pyodide
cat: Modules and tools
match: Pyodide, WebAssembly
Real CPython compiled to WebAssembly so it runs inside a browser. It's what runs your code in Python Forge.

## REPL
cat: Modules and tools
match: REPL, interactive shell, interpreter, CPython
The interactive Python prompt where each line runs as you type it. The interpreter is the program that runs Python code.

## pathlib
cat: Data and files
code: pathlib, Path
The standard module for file paths. `Path("a") / "b.txt"` joins paths on any operating system.

## file mode
cat: Data and files
match: file mode, file modes
The second argument to `open()`: `"r"` read (default), `"w"` write (erases first), `"a"` append.

## encoding
cat: Data and files
match: encoding, encodings, UTF-8
How text is stored as bytes. Always pass `encoding="utf-8"` when opening text files.

## context manager
cat: Data and files
match: context manager, context managers, with statement, with block
code: with, contextmanager
An object used with `with` that guarantees setup and cleanup, like closing a file even if an error happens.
eg: with open(path) as f: ...

## JSON
cat: Data and files
match: JSON
code: json
A text format for data (objects, lists, strings, numbers, true/false/null) used by most web APIs. Python's `json` module reads and writes it.

## CSV
cat: Data and files
match: CSV
code: csv
Comma-separated values: a plain-text table format. Python's `csv` module reads and writes it.

## serialize
cat: Data and files
match: serialize, serializing, serialization, deserialize, round trip, round-trip
Turning objects into text or bytes to save or send them, and back again.

## regular expression
cat: Data and files
match: regular expression, regular expressions, regex, regexes, pattern, patterns
code: re
A mini-language for describing text patterns, used to find, check or replace text.
eg: re.findall(r"\d+", "a1b22")   # ['1', '22']

## raw string
cat: Data and files
match: raw string, raw strings
A string with an `r` prefix, where backslashes stay as-is. Use them for regex patterns.
eg: r"\d+"

## capture group
cat: Data and files
match: capture group, capture groups, group, groups, named group, named groups, backreference
Part of a regex in parentheses whose matched text you can pull out separately.

## f-string
cat: Text
match: f-string, f-strings, formatted string
A string starting with `f` where `{expressions}` are filled in.
eg: f"{name} is {age}"

## format spec
cat: Text
match: format spec, format specs, format specifier
The part after `:` inside an f-string's braces that controls display: width, alignment, decimals, commas…
eg: f"{price:.2f}"   # 2 decimal places

## escape sequence
cat: Text
match: escape sequence, escape sequences, newline, newlines
A backslash code inside a string, like `\n` (newline) or `\t` (tab).

## whitespace
cat: Text
match: whitespace
Spaces, tabs and newlines. `str.split()` with no argument splits on any run of whitespace.

## Counter
cat: Data and files
code: Counter
A dict subclass from `collections` that counts things.
eg: Counter("banana").most_common(1)   # [('a', 3)]

## defaultdict
cat: Data and files
code: defaultdict
A dict that creates a default value (like an empty list) the first time a missing key is used.

## deque
cat: Data and files
code: deque
A double-ended queue from `collections`: fast adds and removes at both ends. Great for sliding windows.

## datetime
cat: Data and files
code: datetime, date, timedelta
The standard module for dates and times. Subtracting dates gives a `timedelta`.

## itertools
cat: Data and files
code: itertools, islice, chain, combinations, permutations, product, accumulate
A standard module of fast tools for working with iterables.

## functools
cat: Data and files
code: functools, cache, lru_cache, partial, reduce
A standard module of tools for functions, like `@cache`, `@wraps` and `partial`.

## random
cat: Data and files
code: random, randint, seed
The standard module for pseudo-random numbers. `random.Random(seed)` gives a repeatable generator.

## algorithm
cat: Concepts
match: algorithm, algorithms
A step-by-step method for solving a problem.

## brute force
cat: Concepts
match: brute force, brute-force
Solving a problem by trying every possibility.

## dynamic programming
cat: Concepts
match: dynamic programming
Solving a big problem by reusing saved answers to smaller overlapping subproblems.

## big-O
cat: Concepts
match: O(1), O(n), big-O, linear, exponential
A rough measure of how running time grows with input size. O(1) is constant, O(n) grows in step with the input, exponential explodes.

## hash map
cat: Concepts
match: hash map, hash table
The data structure behind dicts and sets that makes lookups by key nearly instant.

## sliding window
cat: Concepts
match: sliding window
Processing a moving range of items, adding new ones at one end and dropping old ones from the other.

## idiomatic
cat: Concepts
match: idiomatic, idiom, idioms, Pythonic
Written the way experienced Python programmers usually write it: clear, simple, using the language's features.

## refactor
cat: Concepts
match: refactor, refactoring, refactored
Restructuring code to make it cleaner without changing what it does.

## validation
cat: Concepts
match: validation, validate, validates, validating, validated
Checking that input is acceptable before using it, and rejecting bad input with a clear error.

## parse
cat: Concepts
match: parse, parses, parsing, parsed, parser
Reading text and turning it into structured data a program can use.

## tokenize
cat: Concepts
match: tokenize, tokenizer, tokenizing, token, tokens
Splitting text into meaningful pieces (tokens), like numbers and operators, before parsing.

## recursive descent
cat: Concepts
match: recursive descent, precedence, associativity, right-associative, left-associative
A parsing method with one function per precedence level. Precedence decides which operators bind tighter (`*` before `+`); associativity decides the order for equal ones.

## API
cat: Concepts
match: API, APIs
Application programming interface: the functions, classes or web endpoints one piece of software offers for others to use.

## dispatch
cat: Concepts
match: dispatch, dispatches, dispatch table
Choosing which function to run based on a value, often with a dict mapping names to functions.

## state
cat: Concepts
match: state, stateful
The data a program or object remembers between steps.

## deterministic
cat: Concepts
match: deterministic, reproducible, repeatable
Always giving the same output for the same input. Seeded random numbers and sorted keys make output deterministic.

## Unicode
cat: Text
match: Unicode, ASCII, Cyrillic
code: ord, chr
Unicode gives every character a number; ASCII is its first 128 (English letters, digits, punctuation). `ord("a")` is 97 and `chr(97)` is `"a"`.
