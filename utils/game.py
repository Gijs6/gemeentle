import os
import random
from datetime import date, timedelta

from flask import current_app, session

import data.gemeente_info as gemeente_info

EPOCH = date(2026, 5, 28)

MAX_DAY_SESSIONS = 60
MAX_HISTORY_ENTRIES = 120

HINTS = [
    "vlag_wapen",
    "kaart",
    "inwoners_oppervlakte",
    "provincie",
    "buren",
    "burgemeester",
]

_shuffled_gemeenten = None


def get_shuffled_gemeenten():
    global _shuffled_gemeenten
    if _shuffled_gemeenten is None:
        seed = os.environ["SHUFFLE_SEED"]
        gemeenten = list(gemeente_info.names())
        random.Random(seed).shuffle(gemeenten)
        _shuffled_gemeenten = gemeenten
    return _shuffled_gemeenten


def get_revealed_indices(gemeente, hints_revealed, max_hints):
    letter_count = sum(1 for c in gemeente if c not in (" ", "-", "'"))
    if letter_count <= 1:
        return set()
    positions = list(range(1, letter_count))
    random.Random(gemeente).shuffle(positions)
    wrong_guesses = hints_revealed - 1
    if wrong_guesses < 2:
        return set()
    count = round(len(positions) * (wrong_guesses - 1) / (max_hints * 2))
    return set(positions[:count])


def today_index():
    return (date.today() - EPOCH).days


def gemeente_for_day(day_index, allow_dev_override=False):
    if allow_dev_override and current_app.debug and "dev_gemeente" in session:
        return session["dev_gemeente"]
    gemeenten = get_shuffled_gemeenten()
    return gemeenten[day_index % len(gemeenten)]


def _touch_day_order(day_index):
    order = session.get("day_order", [])
    if day_index in order:
        order.remove(day_index)
    order.append(day_index)

    while len(order) > MAX_DAY_SESSIONS:
        evicted = order.pop(0)
        session.pop(f"day_{evicted}", None)

    session["day_order"] = order


def get_day_state(day_index):
    is_today = day_index == today_index()
    gemeente = gemeente_for_day(day_index, allow_dev_override=is_today)
    session_key = f"day_{day_index}"

    if session_key not in session:
        session[session_key] = {"guesses": [], "result": "playing", "hints_revealed": 1}

    _touch_day_order(day_index)
    session.modified = True

    game_data = session[session_key]
    info = gemeente_info.get(gemeente)

    return {
        "date": str(EPOCH + timedelta(days=day_index)),
        "guesses": game_data["guesses"],
        "result": game_data["result"],
        "gemeente": gemeente,
        "hints_revealed": game_data["hints_revealed"],
        "max_hints": len(HINTS),
        "hints": build_hints(info, game_data["hints_revealed"]),
        "has_data": bool(info.get("vlag") or info.get("wapen")),
        "day_number": day_index + 1,
        "revealed_indices": get_revealed_indices(
            gemeente, game_data["hints_revealed"], len(HINTS)
        ),
        "error": None,
        "is_archive": not is_today,
        "day_date": EPOCH + timedelta(days=day_index),
    }


def record_result(date_str, result, guesses):
    history = session.get("history", {})
    history[date_str] = {"result": result, "guesses": guesses}
    if len(history) > MAX_HISTORY_ENTRIES:
        for key in sorted(history)[: len(history) - MAX_HISTORY_ENTRIES]:
            del history[key]
    session["history"] = history


def submit_guess(day_index, guess):
    state = get_day_state(day_index)
    session_key = f"day_{day_index}"
    game_data = session[session_key]

    if state["result"] != "playing":
        return state

    guess = guess.strip()
    if guess.lower() not in get_valid_names():
        state["error"] = "invalid"
        return state

    if any(g.lower() == guess.lower() for g in game_data["guesses"]):
        state["error"] = "duplicate"
        return state

    guesses = game_data["guesses"] + [guess]
    game_data["guesses"] = guesses
    date_str = str(EPOCH + timedelta(days=day_index))

    if guess.lower() == state["gemeente"].lower():
        game_data["result"] = "won"
        record_result(date_str, "won", len(guesses))
    else:
        game_data["hints_revealed"] = min(game_data["hints_revealed"] + 1, len(HINTS))
        if len(guesses) >= len(HINTS):
            game_data["result"] = "lost"
            record_result(date_str, "lost", len(guesses))

    session[session_key] = game_data
    session.modified = True
    return get_day_state(day_index)


def build_hints(info, revealed):
    all_hints = [
        {
            "type": "vlag_wapen",
            "vlag": bool(info.get("vlag")),
            "wapen": bool(info.get("wapen")),
        },
        {"type": "burgemeester", "burgemeester": info.get("burgemeester")},
        {
            "type": "inwoners_oppervlakte",
            "inwoners": info.get("inwoners"),
            "oppervlakte": info.get("oppervlakte"),
        },
        {"type": "provincie", "provincie": info.get("provincie")},
        {"type": "kaart", "kaart": bool(info.get("kaart"))},
        {"type": "buren", "buren": info.get("buren", [])},
    ]
    return all_hints[:revealed]


_valid_names = None


def get_valid_names():
    global _valid_names
    if _valid_names is None:
        _valid_names = {n.lower() for n in gemeente_info.names()}
    return _valid_names
