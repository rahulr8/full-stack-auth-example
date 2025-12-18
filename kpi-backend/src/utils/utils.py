from collections.abc import Callable, Iterable


def find[T](callable: Callable[[T], bool], iterable: Iterable[T]) -> T | None:
    for i in iterable:
        if callable(i):
            return i
    return None
