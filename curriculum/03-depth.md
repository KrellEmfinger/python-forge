=== d01
title: Classes and objects
kind: read
level: 3
skills: class, __init__, self, methods, class attributes, __repr__
summary: Bundling data with behavior: instances, self, class vs instance attributes, and good reprs.

--- lesson
## A class is a blueprint, an instance is a thing

```python
class Dog:
    species = "Canis familiaris"        # class attribute: shared by all dogs

    def __init__(self, name, age=0):    # runs when you call Dog(...)
        self.name = name                 # instance attributes: per dog
        self.age = age
        self.tricks = []                 # created fresh for each dog

    def learn(self, trick):              # a method: first parameter is the instance
        self.tricks.append(trick)
        return self                      # returning self allows chaining

    def __repr__(self):
        return f"Dog({self.name!r}, age={self.age})"

rex = Dog("Rex", 2)
rex.learn("sit").learn("down")
print(rex)            # Dog('Rex', age=2)
```

`self` is just the instance the method was called on: `rex.learn("sit")` is `Dog.learn(rex, "sit")`.

## Class vs instance attributes

Reading `rex.species` finds the class attribute. *Assigning* `rex.species = "x"` creates an instance attribute that hides it, for that dog only. Never put mutable defaults like `tricks = []` at class level unless you really want them shared.

## __repr__ and __str__

`__repr__` is for developers (unambiguous, ideally looks like the constructor call). `__str__` is for users, and `print()` uses it, falling back to `__repr__` if it's missing.

## Encapsulation by convention

A single leading underscore (`self._balance`) means "internal, please don't touch". Python doesn't enforce privacy; it trusts you.

--- quiz
?! What does this print?
```python
class Counter:
    total = 0
    def __init__(self):
        Counter.total += 1
a, b, c = Counter(), Counter(), Counter()
print(Counter.total)
```
- 1
* 3
- 0
> `total` lives on the class, and each `__init__` increments that one shared value.

?! What does this print?
```python
class Bag:
    items = []
    def add(self, x):
        self.items.append(x)
a, b = Bag(), Bag()
a.add(1)
print(b.items)
```
- []
* [1]
- AttributeError
> `items` is a class attribute: one list shared by every Bag. Create per-instance lists in `__init__`.

?! What does this print?
```python
class P:
    def __init__(self, x):
        self.x = x
    def __repr__(self):
        return f"P({self.x})"
print([P(1), P(2)])
```
- [<P object>, <P object>]
* [P(1), P(2)]
- P(1) P(2)
> Containers display their items with `repr`.

? What is `self` in `rex.learn("sit")`?
- The class `Dog`
* The instance `rex`
- The string "sit"
- A keyword Python fills with None
> Calling a method through an instance passes that instance as the first argument.

=== d02
title: Bank account class
kind: practice
level: 3
skills: classes, properties, exceptions, history
returns: deposit, withdraw
summary: A small class with validation, history and a read-only balance.

--- task
Write a class `Account` for a simple bank account, plus an error type for overdrafts.

**`InsufficientFunds`**: an error class that is a kind of `ValueError` (the starter already has it).

**Creating an account: `Account(owner, balance=0)`**
- Stores the owner's name and the starting balance. Raises `ValueError` if the starting balance is negative.
- Each account also starts with an empty `history` list.

**`deposit(amount)`** and **`withdraw(amount)`**
- Add or remove money, then **return** the new balance.
- Raise `ValueError` if `amount` is 0 or negative.
- `withdraw` raises `InsufficientFunds` when `amount` is more than the balance, with the message `"balance 50, requested 80"` (using the real numbers).
- Each **successful** call adds a tuple to `history`: `("deposit", 50)` or `("withdraw", 20)`. Failed calls add nothing.

**`balance`**: reading `acct.balance` gives the current balance, but **assigning** to it (`acct.balance = 5`) must raise `AttributeError`. It's read-only.

**`transfer(other, amount)`**: withdraws `amount` from this account and deposits it into the `other` account. If the withdrawal fails, nothing changes in either account.

**`repr(acct)`** returns text like `"Account('Ada', balance=30)"`.

--- toolbox
### Read-only attributes: `@property`
A method marked with `@property` is read like a plain attribute, without `()`. If you don't define a setter, assigning to it raises `AttributeError`. Store the real value under a "private" name like `self._balance`.

```python
class Thermostat:
    def __init__(self):
        self._temp = 20

    @property
    def temp(self):
        return self._temp

t = Thermostat()
print(t.temp)   # 20
# t.temp = 30  would raise AttributeError
```

### A helper that doesn't need `self`: `@staticmethod`

```python
class Shop:
    @staticmethod
    def _check(amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
```

Call it as `self._check(amount)` from inside other methods.

### Each object gets its own list
Create lists in `__init__` with `self.history = []`. A list written at class level would be **shared** by every account (see the lesson's quiz).

--- starter
class InsufficientFunds(ValueError):
    pass


class Account:
    def __init__(self, owner, balance=0):
        pass

--- tests
def test_basic():
    """deposit() and withdraw() return the balance"""
    a = Account("Ada")
    expect(a.deposit(50), 50)
    expect(a.withdraw(20), 30)
    expect(a.balance, 30)

def test_history():
    """history records successful operations"""
    a = Account("Ada", 10)
    a.deposit(5)
    a.withdraw(3)
    try:
        a.withdraw(1000)
    except ValueError:
        pass
    expect(a.history, [("deposit", 5), ("withdraw", 3)])

def test_validation():
    """bad amounts and starting balances raise ValueError"""
    a = Account("Ada", 10)
    expect_raises(ValueError, a.deposit, 0)
    expect_raises(ValueError, a.withdraw, -5)
    expect_raises(ValueError, Account, "Bob", -1)

def test_insufficient():
    """overdraw raises InsufficientFunds with a message"""
    a = Account("Ada", 50)
    err = expect_raises(InsufficientFunds, a.withdraw, 80)
    expect(str(err), "balance 50, requested 80")
    check(issubclass(InsufficientFunds, ValueError), "InsufficientFunds should subclass ValueError")

def test_readonly():
    """balance can't be assigned"""
    a = Account("Ada", 5)
    expect_raises(AttributeError, setattr, a, "balance", 999)

def test_transfer():
    """transfer() moves money, or nothing"""
    a, b = Account("Ada", 100), Account("Bob")
    a.transfer(b, 40)
    expect((a.balance, b.balance), (60, 40))
    expect_raises(InsufficientFunds, a.transfer, b, 500)
    expect((a.balance, b.balance), (60, 40))

def test_repr():
    """repr() looks like the constructor"""
    expect(repr(Account("Ada", 30)), "Account('Ada', balance=30)")

def test_separate_history():
    """each account has its own history"""
    a, b = Account("A"), Account("B")
    a.deposit(1)
    expect(b.history, [])

--- hints
### __init__
- Check the starting balance first: `if balance < 0: raise ValueError(...)`.
- Then store three things: `self.owner = owner`, `self._balance = balance` (underscore, because the public `balance` will be a property), and `self.history = []`.
### balance
- Add a method named `balance` that just returns `self._balance`, and put `@property` on the line above it.
- With no setter defined, `acct.balance = 5` raises `AttributeError` automatically.
### deposit / withdraw
- Both need the "amount must be positive" check, so write it once as a helper (see `@staticmethod` in the Toolbox) and call it at the start of each method.
- `deposit`: add to `self._balance`, append `("deposit", amount)` to `self.history`, and return `self._balance`.
- `withdraw`: after the positive check, `if amount > self._balance: raise InsufficientFunds(f"balance {self._balance}, requested {amount}")`. Only after that, subtract, record the history and return.
### transfer
- Order is everything here. Which step could fail? Do that one first.
- `self.withdraw(amount)` then `other.deposit(amount)`. If the withdraw raises, Python never reaches the deposit line.
### __repr__
- `return f"Account({self.owner!r}, balance={self._balance})"`. The `!r` adds the quotes around the name.

--- solution
class InsufficientFunds(ValueError):
    """Withdrawal larger than the balance."""


class Account:
    def __init__(self, owner, balance=0):
        if balance < 0:
            raise ValueError("starting balance can't be negative")
        self.owner = owner
        self._balance = balance
        self.history = []

    @property
    def balance(self):
        return self._balance

    @staticmethod
    def _check(amount):
        if amount <= 0:
            raise ValueError(f"amount must be positive, got {amount}")

    def deposit(self, amount):
        self._check(amount)
        self._balance += amount
        self.history.append(("deposit", amount))
        return self._balance

    def withdraw(self, amount):
        self._check(amount)
        if amount > self._balance:
            raise InsufficientFunds(f"balance {self._balance}, requested {amount}")
        self._balance -= amount
        self.history.append(("withdraw", amount))
        return self._balance

    def transfer(self, other, amount):
        self.withdraw(amount)
        other.deposit(amount)

    def __repr__(self):
        return f"Account({self.owner!r}, balance={self._balance})"

--- notes
- A **property** without a setter is the Pythonic read-only attribute: callers write `acct.balance` as if it were plain data, while you keep control of it.
- `@staticmethod` marks a helper that doesn't need `self`. It still lives on the class, next to the code that uses it.
- `transfer` gets its "all or nothing" behavior for free from ordering: the risky step (withdraw) runs first.
- `{self.owner!r}` adds quotes, so the repr reads like real Python: `Account('Ada', balance=30)`.

=== d03
title: Inheritance and polymorphism
kind: practice
level: 3
skills: inheritance, super(), abstract methods, polymorphism, isinstance
returns: area, perimeter, total_area
summary: A Shape hierarchy where each subclass supplies its own area and perimeter.

--- lesson
```python
class Animal:
    def __init__(self, name):
        self.name = name
    def speak(self):
        raise NotImplementedError

class Dog(Animal):
    def __init__(self, name, breed):
        super().__init__(name)        # let the parent set up its part
        self.breed = breed
    def speak(self):                  # override
        return "Woof"
```

**Polymorphism** means code like `for a in animals: a.speak()` works on any subclass, and each one does its own thing. Prefer this over `if type == ...` chains.

`abc.ABC` with `@abstractmethod` makes the base class refuse to be instantiated until a subclass implements the method.

--- task
Build a small family of shape classes.

**1. `Shape`**: an **abstract base class**. It declares two abstract methods, `area()` and `perimeter()`, and has one normal method:
- `describe()` **returns** `"<ClassName> with area A and perimeter P"`, with both numbers shown to 2 decimals.
- Trying to create a `Shape()` directly must raise `TypeError` (abstract classes do this automatically; see the Toolbox).

**2. `Rectangle(width, height)`**: area is width × height, and perimeter is 2 × (width + height).

**3. `Square(side)`**: a **subclass of `Rectangle`**. Its `__init__` calls `super().__init__(side, side)`, and it needs nothing else.

**4. `Circle(radius)`**: area is π × radius², and perimeter is 2 × π × radius. Use `math.pi`.

**5. `total_area(shapes)`**: a normal function that **returns** the sum of the areas of a list of shapes, rounded to 2 decimals.

**Examples:** `Square(3).describe()` returns `"Square with area 9.00 and perimeter 12.00"`, and `total_area([Rectangle(2, 5), Square(2), Circle(1)])` returns `17.14`.

--- toolbox
### Abstract methods
Inherit from `ABC` and mark methods with `@abstractmethod`. Python then refuses to create the class itself (`TypeError`), but subclasses that fill in every abstract method work normally. The body can be just `...`.

```python
from abc import ABC, abstractmethod

class Animal(ABC):
    @abstractmethod
    def sound(self): ...

class Cat(Animal):
    def sound(self):
        return "meow"

print(Cat().sound())   # meow
# Animal()  would raise TypeError
```

### Calling the parent's `__init__`: `super()`

```python
class Pet:
    def __init__(self, name):
        self.name = name

class Dog(Pet):
    def __init__(self, name, breed):
        super().__init__(name)   # let the parent set up its part first
        self.breed = breed

rex = Dog("Rex", "shepherd")
print(rex.name, rex.breed)   # Rex shepherd
```

### The real class name, from inside a method
`type(self).__name__` is the name of the actual class, even when the method is defined in a parent.

```python
class Base:
    def who(self):
        return type(self).__name__

class Child(Base): pass
print(Child().who())   # Child
```

### π and squares
`math.pi` is π. `r ** 2` is r squared.

--- starter
import math
from abc import ABC, abstractmethod


class Shape(ABC):
    pass


class Rectangle(Shape):
    pass


class Square(Rectangle):
    pass


class Circle(Shape):
    pass


def total_area(shapes):
    pass

--- tests
def test_abstract():
    """Shape can't be created directly"""
    expect_raises(TypeError, Shape)

def test_rectangle():
    """Rectangle area and perimeter"""
    r = Rectangle(3, 4)
    expect((r.area(), r.perimeter()), (12, 14))

def test_square_is_rectangle():
    """Square inherits from Rectangle"""
    s = Square(3)
    check(isinstance(s, Rectangle), "Square should subclass Rectangle")
    expect((s.area(), s.perimeter()), (9, 12))

def test_circle():
    """Circle uses pi"""
    c = Circle(1)
    expect_close(c.area(), 3.141592653589793)
    expect_close(c.perimeter(), 6.283185307179586)

def test_describe():
    """describe() uses the class name"""
    expect(Square(3).describe(), "Square with area 9.00 and perimeter 12.00")
    expect(Circle(2).describe(), "Circle with area 12.57 and perimeter 12.57")

def test_total():
    """total_area() works on any mix"""
    expect(total_area([Rectangle(2, 5), Square(2), Circle(1)]), 17.14)
    expect(total_area([]), 0)

def test_super_used():
    """Square calls super().__init__"""
    check(calls("super"), "Use super().__init__(side, side) in Square.")

--- hints
### Shape
- `class Shape(ABC):` with two methods, `area(self)` and `perimeter(self)`, each decorated with `@abstractmethod` and with `...` as the body.
- `describe` is a normal method that calls the subclass's methods: `self.area()` and `self.perimeter()`.
- `return f"{type(self).__name__} with area {self.area():.2f} and perimeter {___________:.2f}"`
### Rectangle and Circle
- Each needs `__init__` to store its measurements (`self.width`, `self.height` / `self.radius`), plus `area` and `perimeter` methods that return numbers.
- Circle: `math.pi * self.radius ** 2` and `2 * math.pi * self.radius`.
### Square
- The whole class is `class Square(Rectangle):` plus one `__init__(self, side)` method.
- Inside it: `super().__init__(____, ____)`. A square is a rectangle whose width and height are both the side.
### total_area
- `sum(shape.area() for shape in shapes)` works for any mix of shapes. That's polymorphism.
- Wrap it in `round(..., 2)`.

--- solution
import math
from abc import ABC, abstractmethod


class Shape(ABC):
    @abstractmethod
    def area(self): ...

    @abstractmethod
    def perimeter(self): ...

    def describe(self):
        return f"{type(self).__name__} with area {self.area():.2f} and perimeter {self.perimeter():.2f}"


class Rectangle(Shape):
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

    def perimeter(self):
        return 2 * (self.width + self.height)


class Square(Rectangle):
    def __init__(self, side):
        super().__init__(side, side)


class Circle(Shape):
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return math.pi * self.radius ** 2

    def perimeter(self):
        return 2 * math.pi * self.radius


def total_area(shapes):
    return round(sum(shape.area() for shape in shapes), 2)

--- notes
- `describe` lives once in the base class but works for every subclass. That's **template method** style: the base defines the shape of the behavior and subclasses fill in the parts.
- `Square` is three lines because it only fixes the constructor. Everything else is inherited.
- `total_area` never checks types; it just calls `.area()`. Anything with that method works (that's "duck typing").
- Design note: Square-as-Rectangle is a famous debate. If rectangles could be resized independently, a square would break. Inheritance should mean "can be used anywhere the parent is used".

=== d04
title: Dunder methods, properties and dataclasses
kind: read
level: 3
skills: __eq__, __add__, __len__, __iter__, @property, dataclasses
summary: Make your objects work with ==, +, len(), for loops and sorting, and let dataclasses write the boilerplate.

--- lesson
## Operators are method calls

| You write | Python calls |
|---|---|
| `a == b` | `a.__eq__(b)` |
| `a + b` | `a.__add__(b)` |
| `a * 3` / `3 * a` | `__mul__` / `__rmul__` |
| `len(a)` | `a.__len__()` |
| `for x in a` | `a.__iter__()` |
| `x in a` | `a.__contains__(x)` |
| `a[i]` | `a.__getitem__(i)` |
| `abs(a)` | `a.__abs__()` |
| `a < b` | `a.__lt__(b)` |
| `bool(a)` | `__bool__`, else `__len__` |

Return `NotImplemented` (not raise) when the other operand is a type you don't handle. Python then tries the reflected method on the other object.

## Properties: computed or guarded attributes

```python
class Temp:
    def __init__(self, c):
        self.celsius = c
    @property
    def fahrenheit(self):
        return self.celsius * 9 / 5 + 32
    @fahrenheit.setter
    def fahrenheit(self, f):
        self.celsius = (f - 32) * 5 / 9
```

## dataclasses write __init__, __repr__ and __eq__ for you

```python
from dataclasses import dataclass, field

@dataclass(order=True, frozen=True)
class Version:
    major: int
    minor: int = 0
    tags: tuple = ()

Version(1, 2) < Version(1, 10)     # True: compares fields in order
```

`frozen=True` makes instances immutable (and hashable), and `order=True` adds `<` and friends. Use `field(default_factory=list)` for mutable defaults.

--- quiz
?! What does this print?
```python
from dataclasses import dataclass
@dataclass
class P:
    x: int
    y: int = 0
print(P(1) == P(1, 0), P(2))
```
* True P(x=2, y=0)
- False P(x=2, y=0)
- True <P object>
> dataclass generates `__eq__` (field by field) and a readable `__repr__`.

?! What does this print?
```python
class Box:
    def __init__(self, items):
        self.items = items
    def __len__(self):
        return len(self.items)
print(bool(Box([])), len(Box([1, 2])))
```
- True 2
* False 2
- TypeError
> With no `__bool__`, truthiness falls back to `__len__`, and 0 is falsy.

?! What does this print?
```python
from dataclasses import dataclass
@dataclass(order=True)
class V:
    major: int
    minor: int
print(sorted([V(1, 10), V(1, 2), V(0, 99)])[0])
```
* V(major=0, minor=99)
- V(major=1, minor=2)
- V(major=1, minor=10)
> `order=True` compares fields like a tuple: major first.

? Why use `field(default_factory=list)` in a dataclass?
- Lists aren't allowed as types
* A plain `= []` default would be shared by all instances (dataclass refuses it)
- It makes the field read-only
- It's faster
> It's the same mutable-default trap as in functions; dataclass raises an error to protect you.

=== d05
title: Vector and Point
kind: practice
level: 4
skills: operator overloading, NotImplemented, __iter__, dataclass(frozen)
returns: magnitude
summary: A 2D vector that supports +, -, *, ==, abs and unpacking, and an immutable, sortable Point.

--- task
**Part 1: `class Vector`** with `x` and `y` (the starter has `__init__`). Add dunder methods so that:
- `Vector(1, 2) + Vector(3, 4)` gives `Vector(4, 6)`, and `-` subtracts the same way.
- `Vector(1, 2) * 3` **and** `3 * Vector(1, 2)` both give `Vector(3, 6)`.
- `Vector(1, 2) * "a"` and `Vector(1, 2) + 5` raise `TypeError` (return `NotImplemented` for types you don't handle; see the Toolbox).
- `==` is true when both x and y match. Comparing with something that isn't a Vector, like `(1, 2)`, is just `False`.
- `abs(v)` is the vector's length, `math.hypot(x, y)`: `abs(Vector(3, 4))` is `5.0`.
- `x, y = v` unpacking works.
- `repr(Vector(1, 2))` is `"Vector(1, 2)"`.

**Part 2: `magnitude(v)`**: a normal function that **returns** `abs(v)` rounded to 3 decimals.

**Part 3: `Point`**: a **frozen dataclass** with `x: float` and `y: float`:
- it can't be modified after creation, and it can go in a set
- `sorted()` orders points by x, then y
- it has a method `distance_to(other)` that **returns** the straight-line distance to another point: `Point(0, 0).distance_to(Point(3, 4))` is `5.0`

--- toolbox
### "I don't handle that type": `NotImplemented`
An operator method can return the special value `NotImplemented` (not raise it). Python then tries the other object's method, and if that also gives up, raises `TypeError` for you.

```python
def __add__(self, other):
    if not isinstance(other, Vector):
        return NotImplemented
    ...
```

### `3 * v` needs the "right-hand" version: `__rmul__`
For `v * 3` Python calls `v.__mul__(3)`. For `3 * v`, the number doesn't know about vectors, so Python calls `v.__rmul__(3)`. Since scaling works the same both ways, you can reuse the method: `__rmul__ = __mul__`.

### Checking against several types
`isinstance(n, (int, float))` is true if `n` is an int **or** a float.

### Length of a 2-D vector: `math.hypot`

```python
import math
print(math.hypot(3, 4))   # 5.0
```

### Unpacking support with `yield`
`x, y = v` works if the class has an `__iter__` method. The quickest way to write one is with `yield`, which hands out one value at a time (generators get a full lesson next).

```python
def __iter__(self):
    yield self.x
    yield self.y
```

### Frozen, sortable dataclasses

```python
from dataclasses import dataclass

@dataclass(frozen=True, order=True)
class Version:
    major: int
    minor: int

print(sorted([Version(1, 2), Version(0, 9)]))   # [Version(major=0, minor=9), Version(major=1, minor=2)]
```

--- starter
import math
from dataclasses import dataclass


class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y


def magnitude(v):
    pass


# Point goes here

--- tests
def test_add_sub():
    """+ and - work"""
    expect(Vector(1, 2) + Vector(3, 4), Vector(4, 6))
    expect(Vector(5, 5) - Vector(1, 2), Vector(4, 3))

def test_scale_both_sides():
    """v * n and n * v"""
    expect(Vector(1, 2) * 3, Vector(3, 6))
    expect(3 * Vector(1, 2), Vector(3, 6))

def test_bad_types():
    """unsupported operands raise TypeError"""
    expect_raises(TypeError, lambda: Vector(1, 2) * "a")
    expect_raises(TypeError, lambda: Vector(1, 2) + 5)
    expect(Vector(1, 2) == (1, 2), False)

def test_abs_iter_repr():
    """abs(), unpacking and repr()"""
    expect(abs(Vector(3, 4)), 5.0)
    x, y = Vector(7, 8)
    expect((x, y), (7, 8))
    expect(repr(Vector(1, 2)), "Vector(1, 2)")
    expect(magnitude(Vector(1, 1)), 1.414)

def test_point_frozen():
    """Point is frozen and hashable"""
    p = Point(1, 2)
    expect_raises(Exception, setattr, p, "x", 5)
    expect(len({Point(1, 2), Point(1, 2), Point(0, 0)}), 2)

def test_point_order():
    """Point sorts by x then y"""
    pts = [Point(2, 1), Point(1, 5), Point(1, 2)]
    expect(sorted(pts), [Point(1, 2), Point(1, 5), Point(2, 1)])

def test_point_distance():
    """distance_to()"""
    expect(Point(0, 0).distance_to(Point(3, 4)), 5.0)

--- hints
### + and -
- `__add__(self, other)`: first `if not isinstance(other, Vector): return NotImplemented`.
- Then build and return a **new** vector: `Vector(self.x + other.x, self.y + other.y)`. `__sub__` is the same with `-`.
### * and 3 *
- `__mul__(self, factor)`: return `NotImplemented` unless `isinstance(factor, (int, float))`.
- Return `Vector(self.x * factor, self.y * factor)`. Then on its own line in the class body: `__rmul__ = __mul__`.
### ==, abs, iter, repr
- `__eq__`: return `NotImplemented` for non-Vectors, otherwise compare `(self.x, self.y) == (other.x, other.y)`.
- `__abs__`: `return math.hypot(self.x, self.y)`. `__iter__`: two `yield` lines (see the Toolbox). `__repr__`: `f"Vector({self.x!r}, {self.y!r})"`.
### magnitude
- `return round(abs(v), ___)`
### Point
- `@dataclass(frozen=True, order=True)` above `class Point:` with the two typed fields `x: float` and `y: float`.
- `frozen=True` gives you "can't modify" and "hashable"; `order=True` gives you sorting by x, then y.
- `distance_to(self, other)`: `return math.hypot(other.x - self.x, other.y - self.y)`.

--- solution
import math
from dataclasses import dataclass


class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return Vector(self.x + other.x, self.y + other.y)

    def __sub__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return Vector(self.x - other.x, self.y - other.y)

    def __mul__(self, factor):
        if not isinstance(factor, (int, float)):
            return NotImplemented
        return Vector(self.x * factor, self.y * factor)

    __rmul__ = __mul__

    def __eq__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    __hash__ = None  # mutable objects that define __eq__ shouldn't be hashable

    def __abs__(self):
        return math.hypot(self.x, self.y)

    def __iter__(self):
        yield self.x
        yield self.y

    def __repr__(self):
        return f"Vector({self.x!r}, {self.y!r})"


def magnitude(v):
    return round(abs(v), 3)


@dataclass(frozen=True, order=True)
class Point:
    x: float
    y: float

    def distance_to(self, other):
        return math.hypot(other.x - self.x, other.y - self.y)

--- notes
- Returning `NotImplemented` lets Python try the other side and then raise a proper `TypeError` for you. For `==`, Python falls back to identity, so `Vector(1, 2) == (1, 2)` is simply `False`.
- `__rmul__ = __mul__` reuses the same function for the reflected case, because scaling is commutative.
- Defining `__eq__` removes the default `__hash__`. Setting `__hash__ = None` makes that explicit for a mutable class. The frozen `Point` gets a working hash automatically.
- A generator `__iter__` is the shortest way to support unpacking and `list(v)`.

=== d06
title: Iterators and generators
kind: read
level: 3
skills: iter, next, yield, lazy evaluation, itertools
summary: What a for loop really does, and how yield makes lazy sequences in a few lines.

--- lesson
## The iterator protocol

`for x in thing` calls `iter(thing)` to get an **iterator**, then calls `next()` on it until it raises `StopIteration`:

```python
it = iter([10, 20])
next(it)   # 10
next(it)   # 20
next(it)   # StopIteration
```

An iterator is single-use: once exhausted, it stays empty.

## Generators: functions that pause

```python
def countdown(n):
    while n > 0:
        yield n        # hand out a value, pause here
        n -= 1

for x in countdown(3):
    print(x)           # 3 2 1
```

Calling `countdown(3)` runs **nothing** yet. It returns a generator, and each `next()` runs until the next `yield`. That laziness means a generator can be infinite or stream a huge file using almost no memory.

`yield from other` delegates to another iterable.

## itertools highlights

```python
from itertools import count, islice, chain, takewhile, accumulate, groupby
list(islice(count(10), 3))        # [10, 11, 12]
list(chain([1], [2, 3]))          # [1, 2, 3]
list(accumulate([1, 2, 3]))       # [1, 3, 6]
list(takewhile(lambda x: x < 3, [1, 2, 5, 1]))   # [1, 2]
```

--- quiz
?! What does this print?
```python
def gen():
    print("start")
    yield 1
    yield 2
g = gen()
print("made")
print(next(g))
```
- start\nmade\n1
* made\nstart\n1
- made\n1
> The body doesn't run until the first `next()`.

?! What does this print?
```python
it = iter([1, 2, 3])
print(sum(it), sum(it))
```
- 6 6
* 6 0
- 6 None
> An iterator is used up after one pass, so the second sum sees nothing.

?! What does this print?
```python
def evens():
    n = 0
    while True:
        yield n
        n += 2
from itertools import islice
print(list(islice(evens(), 4)))
```
* [0, 2, 4, 6]
- [2, 4, 6, 8]
- (runs forever)
> `islice` takes just 4 items from the infinite generator.

?! What does this print?
```python
def both():
    yield from "ab"
    yield from [1]
print(list(both()))
```
- ['ab', 1]
* ['a', 'b', 1]
- ['ab', [1]]
> `yield from` yields each item of the iterable in turn.

=== d07
title: Generator drills
kind: practice
level: 3
skills: yield, generators, itertools, laziness
returns: take
summary: Write lazy pipelines: chunking, Fibonacci, running totals and a file-style grep.

--- task
Write **four generator functions** (they use `yield`, not `return`, to produce values) and one normal function.

**1. `chunked(iterable, size)`**: **yields** lists of `size` items at a time. The last list may be shorter. It must work on endless inputs too, so don't turn the input into a list first.
- `list(chunked(range(5), 2))` gives `[[0, 1], [2, 3], [4]]`.

**2. `fibonacci()`**: **yields** 0, 1, 1, 2, 3, 5, 8, … forever. Each number is the sum of the two before it.

**3. `running_total(nums)`**: **yields** the running sum: `list(running_total([3, 1, 4]))` gives `[3, 4, 8]`.

**4. `grep(lines, word)`**: **yields** `(line_number, line)` for each line that contains `word`, ignoring upper/lower case. Lines are numbered from 1, and the newline at the end of each line is removed.
- `list(grep(["Hello\n", "nothing\n", "say HELLO\n"], "hello"))` gives `[(1, "Hello"), (3, "say HELLO")]`.

**5. `take(n, iterable)`**: a normal function that **returns** a list of the first `n` items, or all of them if there are fewer. `take(3, "abcdef")` returns `["a", "b", "c"]`.

--- toolbox
### The first few items of anything: `itertools.islice`
`islice(iterable, n)` gives just the first `n` items. It works even on endless generators, because it stops asking after `n`.

```python
from itertools import islice, count
print(list(islice(count(10), 3)))   # [10, 11, 12]
```

### Swapping two values in one step

```python
a, b = 0, 1
a, b = b, a + b
print(a, b)   # 1 1
```

### Removing just the trailing newline: `.rstrip("\n")`

```python
print(repr("say hi\n".rstrip("\n")))   # 'say hi'
```

### A fresh list vs clearing one
After yielding a list, make a **new** one with `chunk = []`. Using `chunk.clear()` would empty the same list object the caller already received.

--- starter
def chunked(iterable, size):
    pass


def fibonacci():
    pass


def running_total(nums):
    pass


def grep(lines, word):
    pass


def take(n, iterable):
    pass

--- tests
import types, itertools

def test_chunked():
    """chunked() splits into lists"""
    expect(list(chunked(range(5), 2)), [[0, 1], [2, 3], [4]])
    expect(list(chunked([], 3)), [])

def test_chunked_infinite():
    """chunked() is lazy"""
    gen = chunked(itertools.count(), 3)
    check(isinstance(gen, types.GeneratorType), "chunked should be a generator function")
    expect(next(gen), [0, 1, 2])
    expect(next(gen), [3, 4, 5])

def test_fib():
    """fibonacci() is infinite and correct"""
    expect(take(10, fibonacci()), [0, 1, 1, 2, 3, 5, 8, 13, 21, 34])

def test_running_total():
    """running_total() accumulates"""
    expect(list(running_total([3, 1, 4])), [3, 4, 8])
    check(isinstance(running_total([]), types.GeneratorType), "running_total should yield")

def test_grep():
    """grep() numbers matching lines"""
    lines = ["Hello\n", "nothing here\n", "say HELLO again\n"]
    expect(list(grep(lines, "hello")), [(1, "Hello"), (3, "say HELLO again")])

def test_take():
    """take() returns a list"""
    expect(take(3, "abcdef"), ["a", "b", "c"])
    expect(take(5, [1]), [1])

--- hints
### chunked
- Keep a `chunk = []` and loop over the iterable, appending each item.
- When `len(chunk) == size`, `yield chunk`, then start a new list with `chunk = []`.
- After the loop, there may be leftovers: `if chunk: yield chunk`.
### fibonacci
- Start with the first two numbers in two variables: `a, b = 0, 1`.
- Loop forever with `while True:`. Each pass, `yield a`, then move both along: `a, b = b, a + b`.
### running_total
- Keep `total = 0`. For each `n` in `nums`: add it to `total`, then `yield total`.
### grep
- Number the lines with `enumerate(lines, start=1)`.
- Compare lowercased versions: `if word.lower() in line.lower():`.
- `yield number, line.rstrip("\n")`
### take
- `return list(islice(iterable, ___))`, after `from itertools import islice` at the top.

--- solution
from itertools import islice


def chunked(iterable, size):
    chunk = []
    for item in iterable:
        chunk.append(item)
        if len(chunk) == size:
            yield chunk
            chunk = []
    if chunk:
        yield chunk


def fibonacci():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b


def running_total(nums):
    total = 0
    for n in nums:
        total += n
        yield total


def grep(lines, word):
    needle = word.lower()
    for number, line in enumerate(lines, start=1):
        if needle in line.lower():
            yield number, line.rstrip("\n")


def take(n, iterable):
    return list(islice(iterable, n))

--- notes
- Generators compose into **pipelines**: `grep(open("big.log"), "error")` streams a multi-gigabyte file one line at a time.
- `chunk = []` makes a *new* list after yielding. Clearing the old one with `chunk.clear()` would mutate lists the caller already received.
- Python 3.12 added `itertools.batched(iterable, n)`, which does what `chunked` does (it yields tuples).
- `running_total` is `itertools.accumulate`. Knowing the library versions lets you read other people's code faster.

=== d08
title: Closures and decorators
kind: read
level: 4
skills: closures, nonlocal, decorators, functools.wraps, decorator factories
summary: Functions that remember, and functions that wrap other functions.

--- lesson
## Closures

An inner function remembers the variables of the function it was created in, even after that function returns:

```python
def make_multiplier(n):
    def multiply(x):
        return x * n       # n is "closed over"
    return multiply

double = make_multiplier(2)
double(5)   # 10
```

To *reassign* an enclosed variable, declare it `nonlocal`:

```python
def make_counter():
    count = 0
    def increment():
        nonlocal count
        count += 1
        return count
    return increment
```

## Decorators

A decorator takes a function and returns a replacement. `@deco` above a `def` is shorthand for `func = deco(func)`:

```python
import functools, time

def timed(func):
    @functools.wraps(func)            # keep the name and docstring
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            print(f"{func.__name__} took {time.perf_counter() - start:.3f}s")
    return wrapper

@timed
def slow(): ...
```

## Decorators with arguments

Add one more layer: a function that *returns* a decorator.

```python
def repeat(times):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            return [func(*args, **kwargs) for _ in range(times)]
        return wrapper
    return decorator

@repeat(3)
def roll(): ...
```

--- quiz
?! What does this print?
```python
def make_adder(n):
    return lambda x: x + n
add5 = make_adder(5)
print(add5(10))
```
* 15
- 10
- 5
> The lambda closes over `n = 5`.

?! What does this print?
```python
def shout(func):
    def wrapper(*a):
        return func(*a).upper()
    return wrapper
@shout
def greet(name):
    return f"hi {name}"
print(greet("ada"), greet.__name__)
```
- HI ADA greet
* HI ADA wrapper
- hi ada greet
> Without `functools.wraps`, the decorated function takes the wrapper's name. That's why `wraps` exists.

?! What does this print?
```python
fns = [lambda: i for i in range(3)]
print([f() for f in fns])
```
- [0, 1, 2]
* [2, 2, 2]
- [0, 0, 0]
> Closures capture *variables*, not values. All three see `i` after the loop ends. Fix it with `lambda i=i: i`.

? In `@retry(times=3)`, what does `retry(times=3)` return?
- The decorated function
* A decorator, which is then applied to the function
- A wrapper that already ran
- None
> Decorator factories return a decorator, so there's one extra layer.

=== d09
title: Decorator workshop
kind: practice
level: 4
skills: closures, nonlocal, decorators, functools.wraps, decorator factories
returns: make_counter
summary: Build a counter closure, a call counter, a memoizer and a retry decorator factory.

--- task
Build **four tools** using closures and decorators from the lesson above.

**1. `make_counter(start=0)`**
- **Returns:** a new **function**. Each time that function is called, it returns the next number: `start + 1`, then `start + 2`, …
- Separate counters don't affect each other:
  ```
  a, b = make_counter(), make_counter(10)
  a(), a(), b(), a()   →   1, 2, 11, 3
  ```

**2. `@count_calls`**: a decorator. The decorated function works as before, and also keeps a count of how many times it has been called in an attribute `.calls`, starting at 0. The function keeps its original `__name__` and docstring.

**3. `@memoize`**: a decorator that remembers results. The first call with some arguments runs the function and saves the result in a dict exposed as `.cache` (keyed by the tuple of arguments). Later calls with the same arguments return the saved result **without** running the function again.
- After `square(3)` and `square(4)`, `square.cache` is `{(3,): 9, (4,): 16}`.

**4. `@retry(times, exceptions=(Exception,))`**: a decorator **with arguments**. The decorated function is tried up to `times` times in total:
- if it raises one of the listed `exceptions`, try again
- if the last try still fails, let that error escape (re-raise it)
- other kinds of errors escape immediately, without retrying
- as soon as one try succeeds, return its result

--- toolbox
### Functions can carry attributes
A function is an object, so you can store values on it, like `wrapper.calls = 0`. That's how a decorator can expose extra information.

```python
def hello():
    return "hi"
hello.times_used = 0
hello.times_used += 1
print(hello.times_used)   # 1
```

### Keeping the original name: `functools.wraps`
Put `@functools.wraps(func)` above your wrapper function so the decorated result keeps `func`'s `__name__` and docstring.

### Tuples can be dict keys
`args` (from `*args`) is a tuple, and tuples can be dict keys, which is perfect for a cache.

```python
cache = {}
cache[(3,)] = 9
print((3,) in cache)   # True
```

### Re-raising the current error: a bare `raise`
Inside an `except` block, a plain `raise` sends the same error onward, keeping its original traceback.

```python
def parse(text):
    try:
        return int(text)
    except ValueError:
        print("logging it")
        raise   # the same ValueError continues upward

try:
    parse("x")
except ValueError as e:
    print("caller got:", e)   # caller got: invalid literal for int() with base 10: 'x'
```

### Catching any of several error types
`except exceptions:` works when `exceptions` is a tuple of error classes.

--- starter
import functools


def make_counter(start=0):
    pass


def count_calls(func):
    pass


def memoize(func):
    pass


def retry(times, exceptions=(Exception,)):
    pass

--- tests
def test_counter():
    """make_counter() keeps independent state"""
    a, b = make_counter(), make_counter(10)
    expect([a(), a(), b(), a()], [1, 2, 11, 3])

def test_count_calls():
    """@count_calls counts and keeps metadata"""
    @count_calls
    def hello(name):
        """Say hi."""
        return f"hi {name}"
    expect(hello.calls, 0)
    hello("a"); hello("b")
    expect(hello.calls, 2)
    expect((hello.__name__, hello.__doc__), ("hello", "Say hi."))

def test_memoize():
    """@memoize runs once per argument tuple"""
    ran = []
    @memoize
    def square(x):
        ran.append(x)
        return x * x
    expect([square(3), square(3), square(4)], [9, 9, 16])
    expect(ran, [3, 4])
    expect(square.cache, {(3,): 9, (4,): 16})

def test_retry_success():
    """@retry eventually succeeds"""
    attempts = []
    @retry(3, exceptions=(ConnectionError,))
    def flaky():
        attempts.append(1)
        if len(attempts) < 3:
            raise ConnectionError("down")
        return "ok"
    expect(flaky(), "ok")
    expect(len(attempts), 3)

def test_retry_gives_up():
    """@retry re-raises after the last attempt"""
    attempts = []
    @retry(2, exceptions=(ConnectionError,))
    def broken():
        attempts.append(1)
        raise ConnectionError("still down")
    expect_raises(ConnectionError, broken)
    expect(len(attempts), 2)

def test_retry_other_errors():
    """@retry doesn't retry other exception types"""
    attempts = []
    @retry(5, exceptions=(ConnectionError,))
    def typo():
        attempts.append(1)
        raise KeyError("x")
    expect_raises(KeyError, typo)
    expect(len(attempts), 1)

--- hints
### make_counter
- Store the current count in a variable inside `make_counter`: `count = start`.
- Define an inner function `counter()` that adds 1 to `count` and returns it, then `return counter` (the function itself, without brackets).
- The inner function changes `count`, which belongs to the outer function, so it needs `nonlocal count` as its first line.
### count_calls
- Shape: `def count_calls(func):`, then inside it `@functools.wraps(func)` and `def wrapper(*args, **kwargs):`, then `return wrapper`.
- Before returning, set `wrapper.calls = 0`.
- Inside `wrapper`: `wrapper.calls += 1`, then `return func(*args, **kwargs)`.
### memoize
- Same shape as `count_calls`, but with `wrapper.cache = {}` and a wrapper that takes `*args`.
- Inside: `if args not in wrapper.cache:` run `func(*args)` and store the result under `wrapper.cache[args]`.
- Then always `return wrapper.cache[args]`.
### retry
- Three layers: `retry(times, exceptions)` returns `decorator(func)`, which returns `wrapper(*args, **kwargs)`.
- In the wrapper, loop over the attempts: `for attempt in range(1, times + 1):` and inside it, `try: return func(*args, **kwargs)`.
- `except exceptions:` → `if attempt == times: raise`. Otherwise the loop simply goes round again. Errors not in `exceptions` aren't caught, so they escape on their own.

--- solution
import functools


def make_counter(start=0):
    count = start

    def counter():
        nonlocal count
        count += 1
        return count
    return counter


def count_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return func(*args, **kwargs)
    wrapper.calls = 0
    return wrapper


def memoize(func):
    @functools.wraps(func)
    def wrapper(*args):
        if args not in wrapper.cache:
            wrapper.cache[args] = func(*args)
        return wrapper.cache[args]
    wrapper.cache = {}
    return wrapper


def retry(times, exceptions=(Exception,)):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except exceptions:
                    if attempt == times:
                        raise
        return wrapper
    return decorator

--- notes
- A bare `raise` inside `except` re-raises the current exception with its original traceback, which is cleaner than saving it to a variable.
- `except exceptions:` works with a tuple of types, which is why the parameter defaults to a tuple.
- Storing state on the wrapper (`wrapper.calls`, `wrapper.cache`) makes it inspectable from outside. `functools.lru_cache` exposes `cache_info()` in the same spirit.
- In production you'd add a delay with backoff between retries. That's left out here to keep tests instant.

=== d10
title: Context managers
kind: practice
level: 4
skills: with, __enter__/__exit__, contextlib.contextmanager, cleanup
summary: Guarantee setup and cleanup with a class-based and a generator-based context manager.

--- lesson
`with` guarantees cleanup. Any object with `__enter__` and `__exit__` works:

```python
class Opened:
    def __enter__(self):
        print("setup")
        return self                    # bound by `as`
    def __exit__(self, exc_type, exc, tb):
        print("cleanup")
        return False                   # True would swallow the exception
```

`contextlib.contextmanager` turns a generator into one. Code before `yield` is setup and code after it is cleanup (put it in `finally` so it runs on errors):

```python
from contextlib import contextmanager

@contextmanager
def tag(name):
    print(f"<{name}>")
    try:
        yield
    finally:
        print(f"</{name}>")
```

--- task
Build **three context managers** (things you use with `with`).

**1. `class Indent`**: collects indented lines of text.
- `Indent()` starts with an empty `lines` list and an indentation level of 0.
- `line(text)` appends `text` to `lines`, with **2 spaces per level** in front.
- Using the object in a `with` block raises the level by 1 inside the block, and puts it back afterwards, even if an error happens inside. It must **not** swallow errors.
  ```
  doc = Indent()
  doc.line("root")
  with doc:
      doc.line("child")      # stored as "  child"
  doc.line("end")            # back to "end"
  ```

**2. `temp_attr(obj, name, value)`**: written with `@contextmanager`. Inside the `with` block, `obj.<name>` is set to `value`. Afterwards (even after an error) the old value is put back. If the attribute didn't exist before, it's deleted afterwards.

**3. `suppress_and_log(log, *exc_types)`**: written with `@contextmanager`. If code inside the block raises one of `exc_types`, the error is swallowed and the text `"TypeName: message"` is appended to the list `log`. Any other error is not caught.
- After `with suppress_and_log(log, ZeroDivisionError): 1 / 0`, `log` is `["ZeroDivisionError: division by zero"]`.

--- toolbox
### What `with` calls: `__enter__` and `__exit__`
`with obj:` calls `obj.__enter__()` at the start and `obj.__exit__(exc_type, exc, tb)` at the end, **even if the block raised**. If `__exit__` returns `False`, any error continues on as normal.

```python
class Shout:
    def __enter__(self):
        print("start")
        return self
    def __exit__(self, exc_type, exc, tb):
        print("end")
        return False
```

### Getting, setting and deleting attributes by name

```python
class C: pass
c = C()
setattr(c, "size", 3)          # same as c.size = 3
print(getattr(c, "size"))      # 3
print(getattr(c, "color", "none"))   # none   (a default if missing)
delattr(c, "size")             # same as del c.size
print(hasattr(c, "size"))      # False
```

### A "nothing was there" marker
`None` might be a real attribute value, so use a unique object as the "missing" marker and check with `is`.

```python
class C: pass
c = C()
_MISSING = object()
old = getattr(c, "color", _MISSING)
print(old is _MISSING)   # True
```

### Catching, then reading the error's type and message

```python
try:
    1 / 0
except (KeyError, ZeroDivisionError) as e:
    print(type(e).__name__, str(e))   # ZeroDivisionError division by zero
```

--- starter
from contextlib import contextmanager


class Indent:
    pass


@contextmanager
def temp_attr(obj, name, value):
    yield


@contextmanager
def suppress_and_log(log, *exc_types):
    yield

--- tests
def test_indent():
    """Indent nests with `with`"""
    doc = Indent()
    doc.line("root")
    with doc:
        doc.line("child")
        with doc:
            doc.line("grandchild")
        doc.line("child 2")
    doc.line("end")
    expect(doc.lines, ["root", "  child", "    grandchild", "  child 2", "end"])

def test_indent_error():
    """Indent restores the level and doesn't swallow errors"""
    doc = Indent()
    try:
        with doc:
            raise ValueError("boom")
    except ValueError:
        pass
    else:
        check(False, "the ValueError was swallowed")
    doc.line("after")
    expect(doc.lines, ["after"])

class Cfg:
    debug = False

def test_temp_attr():
    """temp_attr() restores the old value"""
    c = Cfg()
    c.debug = False
    with temp_attr(c, "debug", True):
        expect(c.debug, True)
    expect(c.debug, False)

def test_temp_attr_error_and_missing():
    """temp_attr() restores on error and deletes new attributes"""
    c = Cfg()
    try:
        with temp_attr(c, "level", 3):
            raise RuntimeError
    except RuntimeError:
        pass
    check(not hasattr(c, "level"), "level should be removed afterwards")

def test_suppress():
    """suppress_and_log() logs matching errors"""
    log = []
    with suppress_and_log(log, KeyError, ZeroDivisionError):
        1 / 0
    expect(log, ["ZeroDivisionError: division by zero"])

def test_suppress_other():
    """suppress_and_log() lets other errors through"""
    log = []
    expect_raises(ValueError, lambda: _raise_inside(log))
    expect(log, [])

def _raise_inside(log):
    with suppress_and_log(log, KeyError):
        raise ValueError("nope")

--- hints
### Indent
- `__init__` sets `self.lines = []` and `self.level = 0`. `line(text)` appends `"  " * self.level + text`.
- `__enter__`: `self.level += 1`, then `return self`.
- `__exit__(self, exc_type, exc, tb)`: `self.level -= 1`, then `return False` so errors aren't swallowed.
### temp_attr
- Before the `yield`: remember the old value with `old = getattr(obj, name, _MISSING)`, then `setattr(obj, name, value)`.
- Put the `yield` inside `try:`, and the restoring code in `finally:` so it runs even after an error.
- Restoring: `if old is _MISSING: delattr(obj, name)`, `else: setattr(obj, name, ___)`.
### suppress_and_log
- The whole body is a `try` / `except` around a single `yield`.
- `except exc_types as e:` (it's already a tuple, thanks to `*exc_types`), then `log.append(f"{type(e).__name__}: {e}")`.
- Don't re-raise in that `except`. Swallowing is the point. Other error types aren't caught, so they continue on.

--- solution
from contextlib import contextmanager


class Indent:
    def __init__(self):
        self.lines = []
        self.level = 0

    def line(self, text):
        self.lines.append("  " * self.level + text)

    def __enter__(self):
        self.level += 1
        return self

    def __exit__(self, exc_type, exc, tb):
        self.level -= 1
        return False


_MISSING = object()


@contextmanager
def temp_attr(obj, name, value):
    old = getattr(obj, name, _MISSING)
    setattr(obj, name, value)
    try:
        yield obj
    finally:
        if old is _MISSING:
            delattr(obj, name)
        else:
            setattr(obj, name, old)


@contextmanager
def suppress_and_log(log, *exc_types):
    try:
        yield
    except exc_types as e:
        log.append(f"{type(e).__name__}: {e}")

--- notes
- `_MISSING = object()` is a **sentinel**: a unique object that can't be confused with any real value, including `None`. Use it whenever "no value" and "None" mean different things.
- `__exit__` returning `False` (or `None`) lets exceptions continue. Returning `True` swallows them, which is rarely what you want.
- `contextlib.suppress(*types)` exists in the stdlib, and `unittest.mock.patch` is a heavy-duty `temp_attr`.
- `Indent` returns `self` from `__enter__`, so `with doc as d:` also works.

=== d11
title: Type hints, docstrings and tests
kind: read
level: 3
skills: type hints, typing, docstrings, assert, unittest, pytest
summary: Make code self-documenting and prove it works with automated tests.

--- lesson
## Type hints

```python
def average(scores: list[float]) -> float: ...
def find(users: dict[str, int], name: str) -> int | None: ...

from typing import Callable, Iterable, TypedDict, Protocol
def apply(fn: Callable[[int], int], items: Iterable[int]) -> list[int]: ...
```

Hints **aren't enforced** at runtime. Tools like `mypy`, `pyright` and your editor check them. They're documentation that a computer can verify.

## Docstrings

```python
def average(scores: list[float]) -> float:
    """Return the mean of scores.

    Raises ValueError if scores is empty.
    """
```

`help(average)` and editors show it. Say *what* the function returns and *when* it fails, not *how* it works.

## Testing

A test calls your code and checks the result. The bare minimum is `assert`:

```python
def test_average():
    assert average([2, 4]) == 3
```

**pytest** finds `test_*.py` files and `test_*` functions and runs them, with readable failure output. It's the de facto standard. `pip install pytest`, then run `pytest`. The stdlib has `unittest` (class-based, more ceremony).

Good tests:
- Check one behavior each, with a name that says which.
- Cover **edge cases**: empty input, one item, duplicates, negatives, boundaries (like exactly 90 for an A).
- Test that errors are raised: `with pytest.raises(ValueError): average([])`.
- Are fast and independent of each other.

The tests in this app are written in this same style: open **Tests** under any challenge to read them.

--- quiz
?! What does this print?
```python
def double(x: int) -> int:
    return x * 2
print(double("ab"))
```
- TypeError
* abab
- None
> Hints are not checked at runtime. A type checker would flag this call, but Python happily runs it.

? Which test is the most useful addition for `average(scores)` that raises on empty input?
- `assert average([5]) == 5` repeated with 6, 7 and 8
* A test that `average([])` raises ValueError
- A test that prints the result
- `assert average([1, 2]) is not None`
> Edge cases and error paths are where bugs hide. Repeating the same kind of case adds little.

? What does `int | None` mean in a type hint?
- Bitwise OR of int and None
* The value is an int or None
- The function returns both
- An error
> Since Python 3.10, `X | Y` in hints is a union type (`Optional[int]` in older code).

?! What does this print?
```python
try:
    assert 1 + 1 == 3, "math is broken"
except AssertionError as e:
    print(e)
```
* math is broken
- AssertionError
- False
> The text after the comma becomes the AssertionError message.

=== d12
title: Write the tests
kind: practice
level: 4
skills: testing, edge cases, assert
summary: Turn the tables: write assertions that pass on a correct slugify and catch four buggy ones.

--- task
This time you **don't** write `slugify`. Instead you write the **tests** for it.

**What `slugify(text)` is supposed to do** (the spec):
- lowercase everything
- turn every run of characters that aren't a–z or 0–9 into a **single** `-`
- remove any `-` from the start and the end
- `"Hello, World!"` → `"hello-world"`, `"  Python 3.14 -- Fast!  "` → `"python-3-14-fast"`, `"***"` → `""`

**Your job:** write `check_slugify(slugify)`, a function that receives **some version** of `slugify` as its argument and checks it with `assert` statements.

**How it's graded:** the tests call your `check_slugify` five times:
- once with a **correct** slugify, where none of your asserts may fail
- four times with **buggy** versions, where at least one of your asserts must fail each time. The bugs: one forgets to lowercase, one doesn't collapse runs of symbols into one dash, one leaves dashes at the ends, and one drops digits.

So you need a set of inputs that a correct slugify handles but each buggy one gets wrong.

--- toolbox
### `assert` checks
`assert condition` does nothing when the condition is true, and raises `AssertionError` when it's false. That failure is how a test reports "this is wrong".

```python
assert 2 + 2 == 4            # passes silently
assert "Hi".lower() == "hi"  # passes silently
# assert 1 == 2               would raise AssertionError
```

### A function as an argument
`check_slugify` receives a function and calls it like any other: `slugify("Some Title")`. Different calls to `check_slugify` pass in different versions.

### Thinking like a tester
For each possible bug, ask: "what input would make this bug show?" A good test input is one where the correct answer and the buggy answer are different.

--- starter
def check_slugify(slugify):
    assert slugify("Hello World") == "hello-world"

--- tests
import re

def good(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")

def no_lower(text):
    return re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-")

def no_collapse(text):
    return re.sub(r"[^a-z0-9]", "-", text.lower()).strip("-")

def no_strip(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower())

def drops_digits(text):
    return re.sub(r"[^a-z]+", "-", text.lower()).strip("-")

def _must_fail(impl, label):
    try:
        check_slugify(impl)
    except AssertionError:
        return
    check(False, f"Your checker passed the {label} version. Add a case that exposes it.")

def test_passes_correct():
    """passes the correct slugify"""
    try:
        check_slugify(good)
    except AssertionError as e:
        check(False, f"Your checker rejected the correct version: {e or 'an assert failed'}")

def test_catches_lowercase_bug():
    """catches: forgets to lowercase"""
    _must_fail(no_lower, "no-lowercase")

def test_catches_collapse_bug():
    """catches: doesn't collapse runs of symbols"""
    _must_fail(no_collapse, "doesn't-collapse")

def test_catches_strip_bug():
    """catches: leaves dashes at the ends"""
    _must_fail(no_strip, "leading/trailing dash")

def test_catches_digit_bug():
    """catches: drops digits"""
    _must_fail(drops_digits, "drops-digits")

--- hints
- Start with the three examples from the spec as asserts. They're correct behavior, so the correct version passes them. Run **Check** and see which bugs they already catch.
- "Forgets to lowercase": you need input with capital letters. `"Hello, World!"` already has some.
- "Doesn't collapse runs": you need two or more symbols in a row, like `"a -- b"`. The right answer is `"a-b"`, but the buggy version gives `"a----b"`.
- "Leaves dashes at the ends": input that **starts or ends** with spaces or punctuation, like `"  Python 3.14 -- Fast!  "`.
- "Drops digits": any input containing a number. Again, `"Python 3.14"` does it. One more useful assert: an already-good slug like `"already-a-slug"` should come back unchanged.

--- solution
def check_slugify(slugify):
    """Assertions covering lowercase, runs, ends, digits and empty results."""
    assert slugify("Hello, World!") == "hello-world"
    assert slugify("a -- b") == "a-b"
    assert slugify("  Python 3.14 -- Fast!  ") == "python-3-14-fast"
    assert slugify("***") == ""
    assert slugify("already-a-slug") == "already-a-slug"

--- notes
- Each assertion targets a *category* of bug: case, repeated separators, edges, digits, and the degenerate "nothing left" input. This is how you think about test design. Don't ask "what does it do?"; ask "how could it be wrong?"
- This technique has a name: **mutation testing**. Tools like `mutmut` change your code on purpose and check that your tests notice.
- One already-correct input (`"already-a-slug"`) guards against over-eager implementations that mangle valid slugs.

=== d13
title: Regular expressions
kind: practice
level: 4
skills: re, groups, findall, sub, fullmatch, raw strings
returns: find_emails, is_phone, extract_dates, redact
summary: Find, validate, extract and redact text patterns with the re module.

--- lesson
```python
import re
re.search(r"\d+", "order 66")          # first match object (or None)
re.findall(r"\d+", "1 and 22")         # ['1', '22']
re.fullmatch(r"[a-z]+", "abc")         # whole string must match
re.sub(r"\s+", " ", "a   b")           # replace
m = re.search(r"(\d{4})-(\d{2})", "on 2026-12")
m.group(1), m.groups()                 # '2026', ('2026', '12')
```

| Pattern | Meaning |
|---|---|
| `\d` `\w` `\s` | digit, word char `[A-Za-z0-9_]`, whitespace |
| `.` | any char except newline |
| `*` `+` `?` `{2,4}` | 0+, 1+, 0 or 1, 2 to 4 |
| `[abc]` `[^abc]` | one of / none of |
| `^` `$` `\b` | start, end, word boundary |
| `(…)` `(?:…)` `(?P<name>…)` | capture, group only, named capture |
| `a|b` | either |

Always use **raw strings** `r"..."` so backslashes reach the regex engine intact. With several groups, `findall` returns tuples.

--- task
Write **four functions** using the `re` module (see the lesson above).

**1. `find_emails(text)`**: **returns** a list of all email addresses in the text, in order. An email here is:
- a name made of letters, digits and `. _ + -`
- then `@`
- then a domain made of letters, digits, `-` and dots
- then a final `.` and an ending of **2 or more letters** (like `.org` or `.uk`)
- `find_emails("Mail ada.l+py@math.org or bob_99@mail.co.uk, not @nobody or x@y.")` returns `["ada.l+py@math.org", "bob_99@mail.co.uk"]`

**2. `is_phone(text)`**: **returns** `True` only if the **whole** text is a US phone number in one of these four forms, otherwise `False`:
- `555-123-4567`, `(555) 123-4567`, `555.123.4567` or `5551234567`
- Near-misses like `555-1234-567`, `(555)-123-4567` or `call 555-123-4567` are `False`.

**3. `extract_dates(text)`**: finds dates written as `YYYY-MM-DD` and **returns** them as `(year, month, day)` tuples of **numbers**: `extract_dates("Due 2026-12-25, started 2026-01-05.")` returns `[(2026, 12, 25), (2026, 1, 5)]`. Ignore digit runs that are too long, like `12026-01-01`.

**4. `redact(text)`**: **returns** the text with every run of **4 or more digits** replaced by the same number of `#` characters: `"card 4111222233334444 pin 123"` → `"card ################ pin 123"`.

Write your patterns as raw strings (`r"..."`); a test checks.

--- toolbox
### Compile once, reuse
`re.compile(pattern)` turns a pattern into an object with `.findall`, `.fullmatch`, `.sub` and so on. Saving it as a CAPITALIZED name at the top of the file gives the pattern a readable name.

```python
import re
NUMBER = re.compile(r"\d+")
print(NUMBER.findall("a1 b22"))   # ['1', '22']
```

### Groups change what `findall` returns
With no groups, `findall` returns the whole matches. With **one or more groups** `( )`, it returns just the groups, as tuples. Use `(?: ... )` for a group that only bundles things together and isn't returned.

```python
import re
print(re.findall(r"(\d)-(\d)", "1-2 3-4"))   # [('1', '2'), ('3', '4')]
```

### Whole-string match: `fullmatch`
`pattern.fullmatch(text)` returns a match object if the **entire** text matches, or `None`. `... is not None` turns that into `True`/`False`.

### Word edges: `\b`
`\b` matches at the boundary between a word character and a non-word character, so `\b\d{4}\b` won't match the inside of `12026`.

### "The same as before": backreference `\1`
`\1` means "exactly what group 1 matched", which is useful to force two separators to be the same.

```python
import re
print(bool(re.fullmatch(r"\d([-.])\d\1\d", "1-2-3")), bool(re.fullmatch(r"\d([-.])\d\1\d", "1-2.3")))   # True False
```

### Replacing with a function
`pattern.sub(func, text)` calls `func(match)` for every match and uses whatever it returns as the replacement. `match.group()` is the matched text.

```python
import re
print(re.sub(r"\d+", lambda m: str(len(m.group())), "a 123 b 45"))   # a 3 b 2
```

### Turning text into numbers: `map(int, ...)`

```python
print(tuple(map(int, ("2026", "01", "05"))))   # (2026, 1, 5)
```

--- starter
import re


def find_emails(text):
    pass


def is_phone(text):
    pass


def extract_dates(text):
    pass


def redact(text):
    pass

--- tests
def test_emails():
    """find_emails() finds them in order"""
    text = "Mail ada.l+py@math.org or bob_99@mail.co.uk, not @nobody or x@y."
    expect(find_emails(text), ["ada.l+py@math.org", "bob_99@mail.co.uk"])

def test_phone_good():
    """is_phone() accepts the four formats"""
    for good in ["555-123-4567", "(555) 123-4567", "555.123.4567", "5551234567"]:
        expect(is_phone(good), True, good)

def test_phone_bad():
    """is_phone() rejects near-misses"""
    for bad in ["555-1234-567", "55-123-4567", "(555)-123-4567", "555-123-45678", "call 555-123-4567"]:
        expect(is_phone(bad), False, bad)

def test_dates():
    """extract_dates() returns int tuples"""
    expect(extract_dates("Due 2026-12-25, started 2026-01-05."), [(2026, 12, 25), (2026, 1, 5)])
    expect(extract_dates("id 12026-01-01 and 2026-1-5"), [])

def test_redact():
    """redact() masks 4+ digit runs"""
    expect(redact("card 4111222233334444 pin 123 code 98765"), "card ################ pin 123 code #####")

def test_raw_strings():
    """patterns use raw strings"""
    check('r"' in source or "r'" in source, 'Use raw strings like r"\\d+" for patterns.')

--- hints
### find_emails
- Build the pattern piece by piece. The name part is "one or more of letters, digits, `.`, `_`, `+`, `-`": `[\w.+-]+` (`\w` covers letters, digits and `_`).
- Then `@`, then the domain. Write it as a word part `[\w-]+` followed by **optional** extra `.word` parts in a non-capturing group: `(?:\.[\w-]+)*`.
- Finish with the ending: a dot and 2+ letters, `\.[A-Za-z]{2,}`. Join all the pieces, compile, and `return EMAIL.findall(text)`.
### is_phone
- You have two shapes: the bracket one, `\(\d{3}\) \d{3}-\d{4}`, and the "same separator" one: 3 digits, an optional `-` or `.`, 3 digits, the **same** separator again, 4 digits.
- The second shape: `\d{3}([-.]?)\d{3}\1\d{4}`. The empty separator also counts, which covers `5551234567`.
- Join the two shapes with `|`, compile it, and `return PHONE.fullmatch(text) is not None`.
### extract_dates
- Use three capturing groups with word edges: `\b(\d{4})-(\d{2})-(\d{2})\b`.
- `findall` then gives tuples of strings like `("2026", "12", "25")`.
- Convert each one: `[tuple(map(int, parts)) for parts in DATE.findall(text)]`.
### redact
- The pattern is "4 or more digits": `\d{4,}`.
- Replace each match with `#` repeated to the match's length: `LONG.sub(lambda m: "#" * len(m.group()), text)`.

--- solution
import re

EMAIL = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[A-Za-z]{2,}")
PHONE = re.compile(r"\(\d{3}\) \d{3}-\d{4}|\d{3}([-.]?)\d{3}\1\d{4}")
DATE = re.compile(r"\b(\d{4})-(\d{2})-(\d{2})\b")
LONG_NUMBER = re.compile(r"\d{4,}")


def find_emails(text):
    return EMAIL.findall(text)


def is_phone(text):
    return PHONE.fullmatch(text) is not None


def extract_dates(text):
    return [tuple(map(int, parts)) for parts in DATE.findall(text)]


def redact(text):
    return LONG_NUMBER.sub(lambda m: "#" * len(m.group()), text)

--- notes
- `re.compile` at module level names each pattern and compiles it once. Named constants also make the functions read like plain English.
- The `(?:...)` non-capturing group matters in `EMAIL`: with a capturing group, `findall` would return the group instead of the whole match.
- `\1` (a backreference) forces both phone separators to be the same, which is why `555-123.4567` fails.
- `fullmatch` vs `search`: validation needs the whole string to match, while extraction searches inside text.
- Real email validation is famously hard. For actual sign-ups, send a confirmation email instead of writing the perfect regex.

=== d14
title: JSON and CSV
kind: practice
level: 3
skills: json, csv, io.StringIO, validation, data cleaning
returns: load_users, users_to_json, summarize_csv
summary: Validate JSON input, write stable JSON output, and summarize CSV data.

--- lesson
```python
import json, csv, io

data = json.loads('{"name": "Ada", "tags": ["math"]}')   # text -> dict/list
text = json.dumps(data, indent=2, sort_keys=True)        # dict -> text
# json.load(f) / json.dump(obj, f) work with open files

reader = csv.DictReader(io.StringIO("name,qty\nbolt,3\n"))
for row in reader:            # {'name': 'bolt', 'qty': '3'}: every value is a str
    ...
```

`io.StringIO` makes a string act like a file. CSV values are always text, so convert numbers yourself.

--- task
Write **three functions** that read and write data formats.

**1. `load_users(text)`**
- **Takes:** text that should be a JSON **list** of user objects, each with a `"name"` and an `"age"`.
- **Returns:** the parsed list, if everything is valid.
- **Raises `ValueError`** with these messages:
  - text that isn't valid JSON → a message starting `"invalid JSON"`
  - valid JSON that isn't a list → exactly `"expected a list"`
  - a bad user → a message starting `"user N:"`, where N is the user's position counting from **0**. A user is bad if it isn't an object, if `"name"` isn't a non-empty string, or if `"age"` isn't a whole number from 0 to 150. (`true` and `false` are **not** valid ages.)

**2. `users_to_json(users)`**: **returns** the users as JSON text with keys **sorted**, indented by **2 spaces**, and non-English characters kept as they are (not turned into `\u` codes).
- `users_to_json([{"name": "Ёж", "age": 2}])` returns:
  ```
  [
    {
      "age": 2,
      "name": "Ёж"
    }
  ]
  ```

**3. `summarize_csv(text)`**
- **Takes:** CSV text with the header `category,item,amount`.
- **Returns:** a dict of category → total amount, totals rounded to 2 decimals, with categories in the order they first appear. Rows whose amount isn't a number are skipped.
- `"category,item,amount\nfood,apple,1.20\ntools,saw,15\nfood,bread,2.5\ntools,oops,n/a\n"` gives `{"food": 3.7, "tools": 15.0}`.

--- toolbox
### Catching bad JSON
`json.loads` raises `json.JSONDecodeError` on invalid text. `raise NewError(...) from e` raises your own error while keeping the original as its cause.

```python
import json
try:
    json.loads("{oops")
except json.JSONDecodeError as e:
    print("bad:", e)
```

### Pretty, stable JSON

```python
import json
print(json.dumps({"b": 1, "a": "é"}, indent=2, sort_keys=True, ensure_ascii=False))
```

### The bool trap
In Python, `True` and `False` count as integers, so `isinstance(True, int)` is `True`! To accept only real whole numbers, rule out bools explicitly.

```python
for v in (3, True, "3"):
    print(v, isinstance(v, int) and not isinstance(v, bool))   # 3 True / True False / 3 False
```

### Reading CSV from a string
`csv.DictReader` reads CSV and gives each row as a dict keyed by the header names. `io.StringIO(text)` makes a string act like a file, so the reader can use it.

```python
import csv, io
for row in csv.DictReader(io.StringIO("name,qty\nbolt,3\n")):
    print(row)   # {'name': 'bolt', 'qty': '3'}  every value is text
```

--- starter
import csv
import io
import json


def load_users(text):
    pass


def users_to_json(users):
    pass


def summarize_csv(text):
    pass

--- tests
def test_load_ok():
    """load_users() returns valid users"""
    expect(load_users('[{"name": "Ada", "age": 36}, {"name": "Ёж", "age": 2}]'),
           [{"name": "Ada", "age": 36}, {"name": "Ёж", "age": 2}])

def test_load_bad_json():
    """load_users() rejects broken JSON"""
    err = expect_raises(ValueError, load_users, '[{"name": "Ada",]')
    check(str(err).startswith("invalid JSON"), f"got {str(err)!r}")

def test_load_not_list():
    """load_users() wants a list"""
    err = expect_raises(ValueError, load_users, '{"name": "Ada"}')
    expect(str(err), "expected a list")

def test_load_bad_items():
    """load_users() names the bad item"""
    for bad in ['[{"name": "A", "age": 3}, {"name": "", "age": 3}]',
                '[{"name": "A", "age": 3}, {"name": "B", "age": "3"}]',
                '[{"name": "A", "age": 3}, {"name": "B", "age": 200}]',
                '[{"name": "A", "age": 3}, {"name": "B", "age": true}]',
                '[{"name": "A", "age": 3}, "B"]']:
        err = expect_raises(ValueError, load_users, bad)
        check(str(err).startswith("user 1:"), f"for {bad} got {str(err)!r}")

def test_to_json():
    """users_to_json() is stable and readable"""
    expect(users_to_json([{"name": "Ёж", "age": 2}]), '[\n  {\n    "age": 2,\n    "name": "Ёж"\n  }\n]')

def test_csv():
    """summarize_csv() totals by category"""
    text = "category,item,amount\nfood,apple,1.20\ntools,saw,15\nfood,bread,2.5\ntools,oops,n/a\n"
    expect(summarize_csv(text), {"food": 3.7, "tools": 15.0})
    expect(list(summarize_csv(text)), ["food", "tools"])

--- hints
### load_users
- Parse inside `try:`. In `except json.JSONDecodeError as e:`, raise `ValueError(f"invalid JSON: {e}")`.
- Then `if not isinstance(data, list): raise ValueError("expected a list")`.
- Loop with `for index, user in enumerate(data):` and check each user. A small helper `_check_user(index, user)` keeps it readable. Check in order: is it a dict? Is the name a non-empty string (`isinstance(name, str) and name.strip()`)?
- Age check: `isinstance(age, int) and not isinstance(age, bool) and 0 <= age <= 150`. If any check fails, `raise ValueError(f"user {index}: ...")`. Return `data` at the end.
### users_to_json
- It's one `json.dumps` call with three keyword arguments. Look at "Pretty, stable JSON" in the Toolbox.
### summarize_csv
- Loop over `csv.DictReader(io.StringIO(text))`. Each `row` is a dict with `"category"`, `"item"` and `"amount"` keys.
- Convert the amount inside `try: amount = float(row["amount"])` and `except ValueError: continue` (skip that row).
- Add it up: `totals[cat] = totals.get(cat, 0) + amount`. Then return `{cat: round(total, 2) for cat, total in totals.items()}`.

--- solution
import csv
import io
import json


def _check_user(index, user):
    if not isinstance(user, dict):
        raise ValueError(f"user {index}: expected an object, got {type(user).__name__}")
    name, age = user.get("name"), user.get("age")
    if not isinstance(name, str) or not name.strip():
        raise ValueError(f"user {index}: name must be a non-empty string")
    if not isinstance(age, int) or isinstance(age, bool) or not 0 <= age <= 150:
        raise ValueError(f"user {index}: age must be a whole number from 0 to 150")


def load_users(text):
    try:
        data = json.loads(text)
    except json.JSONDecodeError as e:
        raise ValueError(f"invalid JSON: {e}") from e
    if not isinstance(data, list):
        raise ValueError("expected a list")
    for index, user in enumerate(data):
        _check_user(index, user)
    return data


def users_to_json(users):
    return json.dumps(users, indent=2, sort_keys=True, ensure_ascii=False)


def summarize_csv(text):
    totals = {}
    for row in csv.DictReader(io.StringIO(text)):
        try:
            amount = float(row["amount"])
        except (TypeError, ValueError):
            continue
        totals[row["category"]] = totals.get(row["category"], 0) + amount
    return {category: round(total, 2) for category, total in totals.items()}

--- notes
- `raise ... from e` chains the original error, so the traceback shows both the cause and your clearer message.
- `bool` is a subclass of `int`, so `isinstance(True, int)` is True. Data validation always has to rule out bools explicitly.
- `sort_keys=True` makes output **deterministic**, so diffs in Git only show real changes.
- For bigger validation jobs, libraries like `pydantic` turn these checks into class definitions. Doing it by hand once shows you what they automate.

=== d15
title: Task tracker
kind: build
level: 4
skills: dataclasses, classes, sorting, json, classmethod, __len__/__iter__
returns: add, pending, to_json
summary: A task list with ids, priorities, tags, completion and JSON save/load.

--- task
Build a task tracker in four parts.

**Part 1: `Task`**: a dataclass with these fields, in this order:
- `id: int`
- `title: str`
- `priority: int = 3` (1 is the highest priority, 5 the lowest)
- `done: bool = False`
- `tags: list[str]`, defaulting to an empty list. Every task must get its **own** list (see the Toolbox).

**Part 2: `TaskList`**: a class that holds tasks.
- `add(title, priority=3, tags=())` creates a task, stores it and **returns** it:
  - ids are given out automatically: 1, 2, 3, …
  - the title is stripped of surrounding spaces, and tags are lowercased
  - raises `ValueError` if the title is blank or the priority isn't 1–5
- `complete(task_id)` marks that task as done. It raises `KeyError` if there's no task with that id.
- `len(tasks)` gives the number of tasks, and `for task in tasks:` loops over them in id order.

**Part 3: queries**
- `pending()` **returns** the tasks that aren't done, sorted by priority (1 first), then by id.
- `by_tag(tag)` **returns** the tasks that have that tag (ignoring case), in id order.

**Part 4: saving and loading**
- `remove(task_id)` deletes a task (`KeyError` if unknown). Ids are **never reused**, even after a removal.
- `to_json()` **returns** JSON text shaped like `{"next_id": 4, "tasks": [ ...one dict per task... ]}`.
- `TaskList.from_json(text)` is a **classmethod** that builds a new `TaskList` from that text. The rebuilt list has equal tasks, and its next id continues from the saved `next_id`.

--- toolbox
### A fresh default list per object: `field(default_factory=list)`
A dataclass can't use `= []` as a default (it would be shared). `field(default_factory=list)` calls `list()` to make a new empty list for each object.

```python
from dataclasses import dataclass, field

@dataclass
class Bag:
    items: list = field(default_factory=list)

a, b = Bag(), Bag()
a.items.append(1)
print(b.items)   # []
```

### Dataclass to dict and back: `asdict` and `**`

```python
from dataclasses import dataclass, field, asdict

@dataclass
class Bag:
    items: list = field(default_factory=list)

d = asdict(Bag([1, 2]))      # {'items': [1, 2]}
again = Bag(**d)             # ** spreads the dict into keyword arguments
print(again == Bag([1, 2]))  # True: dataclasses compare field by field
```

### `len()` and `for` on your own class

```python
class Shelf:
    def __init__(self):
        self._books = {}
    def __len__(self):
        return len(self._books)
    def __iter__(self):
        return iter(self._books.values())
```

### Alternative constructors: `@classmethod`
A classmethod receives the class itself as `cls` instead of an object. `cls()` creates a new object, so it's the usual way to write "build one from saved data".

```python
class Shelf:
    @classmethod
    def from_titles(cls, titles):
        shelf = cls()
        ...
        return shelf
```

--- starter
import json
from dataclasses import dataclass, field, asdict


@dataclass
class Task:
    pass


class TaskList:
    pass

--- tests
def sample():
    tl = TaskList()
    tl.add("Write tests", priority=2, tags=["Dev"])
    tl.add("  Buy coffee ", tags=["home"])
    tl.add("Fix bug", priority=1, tags=["dev", "urgent"])
    return tl

def test_task_dataclass():
    """Part 1: Task defaults"""
    t = Task(1, "x")
    expect((t.priority, t.done, t.tags), (3, False, []))
    check(Task(2, "y").tags is not t.tags, "each Task needs its own tags list")

def test_add():
    """Part 2: add() assigns ids and cleans input"""
    tl = sample()
    expect([t.id for t in tl], [1, 2, 3])
    expect(list(tl)[1].title, "Buy coffee")
    expect(list(tl)[0].tags, ["dev"])
    expect(len(tl), 3)

def test_add_validation():
    """Part 2: add() validates"""
    tl = TaskList()
    expect_raises(ValueError, tl.add, "   ")
    expect_raises(ValueError, tl.add, "ok", priority=0)
    expect_raises(ValueError, tl.add, "ok", priority=6)

def test_complete():
    """Part 2: complete() marks done"""
    tl = sample()
    tl.complete(2)
    expect(list(tl)[1].done, True)
    expect_raises(KeyError, tl.complete, 99)

def test_pending():
    """Part 3: pending() sorts by priority, then id"""
    tl = sample()
    tl.add("Another", priority=2)
    tl.complete(3)
    expect([t.id for t in tl.pending()], [1, 4, 2])

def test_by_tag():
    """Part 3: by_tag() is case-insensitive"""
    expect([t.id for t in sample().by_tag("DEV")], [1, 3])

def test_round_trip():
    """Part 4: to_json() / from_json() round trip"""
    tl = sample()
    tl.complete(1)
    copy = TaskList.from_json(tl.to_json())
    expect(list(copy), list(tl))
    check(isinstance(TaskList.__dict__["from_json"], classmethod), "from_json should be a classmethod")

def test_ids_not_reused():
    """Part 4: ids continue after remove and reload"""
    tl = sample()
    tl.remove(3)
    expect_raises(KeyError, tl.remove, 3)
    again = TaskList.from_json(tl.to_json())
    expect(again.add("New").id, 4)
    data = json.loads(tl.to_json())
    expect(data["next_id"], 4)

--- hints
### Part 1: Task
- `@dataclass` above `class Task:` and one line per field, like `priority: int = 3`. Fields without defaults must come first.
- The tags line is `tags: list[str] = field(default_factory=list)`.
### Part 2: TaskList
- In `__init__`, store tasks in a dict keyed by id, `self._tasks = {}`, plus a counter, `self._next_id = 1`. A dict keeps insertion order, which is also id order.
- `add`: strip the title and validate it and the priority, then create `Task(self._next_id, title, priority, tags=[t.lower() for t in tags])`, store it under its id, add 1 to `self._next_id`, and return the task.
- `complete`: `if task_id not in self._tasks: raise KeyError(task_id)`, then set `.done = True` on that task.
- `__len__` returns `len(self._tasks)`, and `__iter__` returns `iter(self._tasks.values())`.
### Part 3: queries
- Because `__iter__` exists, you can write `for t in self` inside your own methods.
- `pending`: `sorted([t for t in self if not t.done], key=lambda t: (t.priority, ____))`.
- `by_tag`: lowercase the tag once, then `[t for t in self if tag in t.tags]`.
### Part 4: saving and loading
- `to_json`: `json.dumps({"next_id": self._next_id, "tasks": [asdict(t) for t in self]})`.
- `from_json(cls, text)`: `data = json.loads(text)`, `tasks = cls()`, then for each dict in `data["tasks"]` make `Task(**raw)` and store it in `tasks._tasks` under its id.
- Don't forget `tasks._next_id = data["next_id"]` before returning. That's what keeps ids from being reused. `remove` is just `del self._tasks[task_id]` after the same `KeyError` check as `complete`.

--- solution
import json
from dataclasses import dataclass, field, asdict


@dataclass
class Task:
    id: int
    title: str
    priority: int = 3
    done: bool = False
    tags: list[str] = field(default_factory=list)


class TaskList:
    """Tasks with stable ids, priorities 1 (highest) to 5, and tags."""

    def __init__(self):
        self._tasks = {}
        self._next_id = 1

    def add(self, title, priority=3, tags=()):
        title = title.strip()
        if not title:
            raise ValueError("title can't be blank")
        if not 1 <= priority <= 5:
            raise ValueError(f"priority must be 1-5, got {priority}")
        task = Task(self._next_id, title, priority, tags=[t.lower() for t in tags])
        self._tasks[task.id] = task
        self._next_id += 1
        return task

    def _get(self, task_id):
        if task_id not in self._tasks:
            raise KeyError(f"no task {task_id}")
        return self._tasks[task_id]

    def complete(self, task_id):
        self._get(task_id).done = True

    def remove(self, task_id):
        self._get(task_id)
        del self._tasks[task_id]

    def pending(self):
        open_tasks = [t for t in self if not t.done]
        return sorted(open_tasks, key=lambda t: (t.priority, t.id))

    def by_tag(self, tag):
        tag = tag.lower()
        return [t for t in self if tag in t.tags]

    def __len__(self):
        return len(self._tasks)

    def __iter__(self):
        return iter(self._tasks.values())

    def to_json(self):
        return json.dumps({"next_id": self._next_id, "tasks": [asdict(t) for t in self]}, indent=2)

    @classmethod
    def from_json(cls, text):
        data = json.loads(text)
        tasks = cls()
        for raw in data["tasks"]:
            task = Task(**raw)
            tasks._tasks[task.id] = task
        tasks._next_id = data["next_id"]
        return tasks

--- notes
- A dict keyed by id gives O(1) lookups for `complete` and `remove`, and insertion order gives id order for free.
- `from_json` is a **classmethod**, an alternative constructor. Using `cls()` instead of `TaskList()` means subclasses get the right type too.
- Saving `next_id` separately is what stops ids being reused after deletions. Deriving it from `max(ids) + 1` would quietly reuse a deleted id, which breaks any reference to it saved elsewhere.
- `asdict` and `Task(**d)` are the matching pair for dataclass ↔ dict. Because the dataclass already defines equality, the round-trip test can just compare lists.
- `pending()` and `by_tag()` iterate over `self`, which reuses `__iter__` instead of reaching into `_tasks` again.
