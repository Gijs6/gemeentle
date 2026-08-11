import glob
import hashlib
import mimetypes
import os
import tempfile
from datetime import date, timedelta

import requests as http
from flask import (
    Blueprint,
    abort,
    current_app,
    make_response,
    redirect,
    render_template,
    request,
    session,
    url_for,
)

import data.gemeente_info as gemeente_info
from utils.game import (
    EPOCH,
    gemeente_for_day,
    get_day_state,
    submit_guess,
    today_index,
)

ALLOWED_IMG_KINDS = {"vlag", "wapen", "kaart"}

IMG_FETCH_ATTEMPTS = 3


def _image_cache_dir():
    path = os.path.join(current_app.instance_path, "images")
    os.makedirs(path, exist_ok=True)
    return path


def _cached_image_path(images_dir, digest):
    matches = glob.glob(os.path.join(images_dir, f"{digest}.*"))
    return matches[0] if matches else None


def _fetch_image(url):
    r = None
    for attempt in range(IMG_FETCH_ATTEMPTS):
        try:
            r = http.get(url, timeout=10, headers={"User-Agent": "gemeentle/1.0"})
            r.raise_for_status()
            break
        except Exception:
            r = None
    if r is None:
        abort(502)
    return r


def proxy_image(url):
    images_dir = _image_cache_dir()
    digest = hashlib.sha256(url.encode()).hexdigest()

    path = _cached_image_path(images_dir, digest)
    if path is None:
        r = _fetch_image(url)
        content_type = (
            r.headers.get("Content-Type", "image/svg+xml").split(";")[0].strip()
        )
        ext = mimetypes.guess_extension(content_type) or ""
        path = os.path.join(images_dir, f"{digest}{ext}")

        fd, tmp_path = tempfile.mkstemp(
            dir=images_dir, prefix=f".{digest}", suffix=".tmp"
        )
        with os.fdopen(fd, "wb") as f:
            f.write(r.content)
        os.replace(tmp_path, path)

    content_type = mimetypes.guess_type(path)[0] or "application/octet-stream"
    with open(path, "rb") as f:
        content = f.read()

    resp = make_response(content)
    resp.headers["Content-Type"] = content_type
    resp.headers["Cache-Control"] = "public, max-age=86400"
    return resp


game_bp = Blueprint("game", __name__)


def game_response(template, state, status=200):
    response = make_response(render_template(template, **state), status)
    response.headers["Cache-Control"] = "no-store"
    response.headers["Vary"] = "Cookie"
    if request.headers.get("HX-Request") and request.method == "POST":
        response.headers["HX-Push-Url"] = "false"
    return response


def guess_status(error):
    if error == "invalid":
        return 422
    if error == "duplicate":
        return 409
    return 200


@game_bp.get("/")
def index():
    return redirect(url_for("game.dag", day=date.today()), 302)


@game_bp.get("/dag/<date:day>")
def dag(day):
    today = date.today()
    day_index = (day - EPOCH).days
    if day_index > today_index() or day_index < 0:
        return redirect(url_for("game.dag", day=today), 302)

    state = get_day_state(day_index)
    prev_day = day - timedelta(days=1) if day_index > 0 else None
    next_day = day + timedelta(days=1) if day_index < today_index() else None
    return game_response(
        "game/day.jinja",
        {
            **state,
            "all_gemeenten": gemeente_info.names(),
            "today": today,
            "prev_day": prev_day,
            "next_day": next_day,
        },
    )


@game_bp.post("/dag/<date:day>/guess")
def dag_guess(day):
    day_index = (day - EPOCH).days
    if day_index > today_index() or day_index < 0:
        return redirect(url_for("game.dag", day=date.today()), 302)
    state = submit_guess(day_index, request.form.get("guess", ""))
    return game_response("game/board.jinja", state, guess_status(state["error"]))


@game_bp.get("/dag/<date:day>/img/<kind>")
def dag_img(day, kind):
    if kind not in ALLOWED_IMG_KINDS:
        abort(404)
    day_index = (day - EPOCH).days
    if day_index > today_index() or day_index < 0:
        abort(404)
    gemeente = gemeente_for_day(
        day_index, allow_dev_override=(day_index == today_index())
    )
    url = gemeente_info.get(gemeente).get(kind)
    if not url:
        abort(404)
    return proxy_image(url)


@game_bp.post("/dev/game")
def dev_game():
    if not current_app.debug:
        abort(404)

    action = request.form.get("action", "day")
    if action == "reset":
        session.pop("dev_gemeente", None)
    elif action == "gemeente":
        naam = request.form.get("gemeente", "").strip()
        match = next(
            (g for g in gemeente_info.names() if g.lower() == naam.lower()), None
        )
        if match:
            session["dev_gemeente"] = match
    else:
        day = int(request.form.get("day", 1)) - 1
        session["dev_gemeente"] = gemeente_for_day(day)

    session.pop(f"day_{today_index()}", None)
    session.modified = True
    return redirect(url_for("game.dag", day=date.today()), 303)


@game_bp.get("/archief")
def archief():
    if not request.headers.get("HX-Request"):
        return redirect(url_for("game.index"), 302)

    history = session.get("history", {})

    months = []
    current_key = None

    for day_idx in range(today_index()):
        d = EPOCH + timedelta(days=day_idx)
        month_key = (d.year, d.month)
        if month_key != current_key:
            current_key = month_key
            months.append({"month_date": d, "weekday_offset": d.weekday(), "days": []})

        entry = history.get(str(d))
        months[-1]["days"].append(
            {
                "date": d,
                "day_number": day_idx + 1,
                "result": entry["result"] if entry else None,
                "guesses": entry["guesses"] if entry else None,
            }
        )

    response = make_response(render_template("game/archief.jinja", months=months))
    response.headers["Cache-Control"] = "no-store"
    response.headers["Vary"] = "Cookie"
    return response
