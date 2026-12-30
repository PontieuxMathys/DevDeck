from flask import Blueprint, jsonify

from routes.helpers import current_project, fail, json_body
from utils import git_utils
from utils.commit_message import build_message
from utils.project_utils import get_commit_settings

bp = Blueprint("git", __name__, url_prefix="/api")


@bp.route("/commits")
def commits():
    project = current_project()
    return jsonify(git_utils.get_recent_commits(project["path"]) if project else [])


@bp.route("/branches")
def branches():
    project = current_project()
    return jsonify(git_utils.get_branches(project["path"]) if project else [])


@bp.route("/stats")
def stats():
    project = current_project()
    if project is None:
        return jsonify({"commits_today": 0, "to_pull": None, "uncommitted": 0})
    path = project["path"]
    return jsonify({
        "commits_today": git_utils.get_commits_today(path),
        "to_pull": git_utils.get_commits_to_pull(path),
        "uncommitted": git_utils.get_uncommitted_files(path)
    })


@bp.route("/commit-push", methods=["POST"])
def commit_push():
    project = current_project()
    if project is None:
        return fail("No project selected.", 404)
    data = json_body()
    message, error = build_message(get_commit_settings(project), data)
    if error:
        return fail(error)
    result = git_utils.commit_and_push(project["path"], message, data["branch"].strip())
    return jsonify(result), 200 if result["success"] else 400
