import uuid

from flask import Blueprint, jsonify

from routes.helpers import current_project, fail, json_body
from utils import project_utils as store
from utils.validation import read_project_fields

bp = Blueprint("projects", __name__, url_prefix="/api/projects")


@bp.route("")
def list_all():
    return jsonify(store.load_projects())


@bp.route("/selected")
def selected():
    return jsonify(current_project())


@bp.route("/select", methods=["POST"])
def select():
    project_id = json_body().get("project_id")
    if not store.select_project(store.load_projects(), project_id):
        return fail("Project not found.")
    return jsonify({"success": True})


@bp.route("/add", methods=["POST"])
def add():
    fields, error = read_project_fields(json_body())
    if error:
        return fail(error)
    project = {"id": uuid.uuid4().hex, **fields}
    store.add_project(store.load_projects(), project)
    return jsonify({"success": True, "project": project})


@bp.route("/update", methods=["POST"])
def update():
    data = json_body()
    fields, error = read_project_fields(data)
    if error:
        return fail(error)
    if not store.update_project(store.load_projects(), data.get("project_id"), fields):
        return fail("Project not found.", 404)
    return jsonify({"success": True})


@bp.route("/delete", methods=["POST"])
def delete():
    project_id = json_body().get("project_id")
    if not store.delete_project(store.load_projects(), project_id):
        return fail("Project not found.", 404)
    return jsonify({"success": True})
