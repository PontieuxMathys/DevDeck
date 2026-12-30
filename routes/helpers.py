from flask import jsonify, request

from utils.project_utils import get_selected_project, load_projects


def fail(error, status=400):
    return jsonify({"success": False, "error": error}), status


def json_body():
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


def current_project():
    return get_selected_project(load_projects())
