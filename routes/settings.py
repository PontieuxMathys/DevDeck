from flask import Blueprint, jsonify

from routes.helpers import current_project, fail, json_body
from utils.project_utils import get_commit_settings, update_commit_settings

bp = Blueprint("settings", __name__, url_prefix="/api/commit-settings")


@bp.route("")
def read():
    project = current_project()
    if project is None:
        return fail("No project selected", 404)
    return jsonify(get_commit_settings(project))


@bp.route("", methods=["POST"])
def save():
    project = current_project()
    if project is None:
        return fail("No project selected", 404)
    settings = json_body()
    if not settings or not update_commit_settings(project, settings):
        return fail("Invalid settings.")
    return jsonify({"success": True})
