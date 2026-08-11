from utils.routing import DateConverter

from .game import game_bp


def register_routes(app):
    app.url_map.converters["date"] = DateConverter
    app.register_blueprint(game_bp)
