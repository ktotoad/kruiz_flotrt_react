"""
Правила: нужен ли загранпаспорт для набора стран/направлений поездки.

Логика: смотрим каждую страну из visited_countries (или аналога).
Если хотя бы для одной в справочнике указано «нужен загран» — считаем,
что оформление идёт по загранпаспорту (в тесте: единый ответ «да»).
Иначе — достаточно внутреннего РФ-паспорта (ответ «нет»).

Неизвестные названия: консервативно считаем True (нужен загран), кроме явного
пустого списка — тогда False.
"""
from __future__ import annotations

from typing import Any, Iterable

from .passport_rules_data import FOREIGN_PASSPORT_BY_DESTINATION


def normalize_destination_name(name: str) -> str:
    if not name or not isinstance(name, str):
        return ""
    s = name.strip().lower()
    s = s.replace("ё", "е")
    while "  " in s:
        s = s.replace("  ", " ")
    return s


def destination_requires_foreign_passport(name: str, *, default_if_unknown: bool = True) -> bool:
    """
    Нужен ли загран для одной страны/направления по тестовому справочнику.
    """
    key = normalize_destination_name(name)
    if not key:
        return default_if_unknown
    if key in FOREIGN_PASSPORT_BY_DESTINATION:
        return FOREIGN_PASSPORT_BY_DESTINATION[key]
    return default_if_unknown


def trip_requires_foreign_passport(visited: Iterable[Any]) -> bool:
    """
    Нужен ли загран хотя бы для одной точки маршрута.

    True  → в UI: «Да», ориентир на формы загранпаспорта.
    False → «Нет», ориентир на внутренний паспорт РФ.

    Пустой список стран → False (нет данных — не форсируем загран в тесте).
    """
    countries = [c for c in visited if c is not None and str(c).strip()]
    if not countries:
        return False
    for c in countries:
        if destination_requires_foreign_passport(str(c), default_if_unknown=True):
            return True
    return False
