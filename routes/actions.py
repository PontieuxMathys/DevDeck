import os
import subprocess

from flask import Blueprint, jsonify

from routes.helpers import current_project, fail, json_body

bp = Blueprint("actions", __name__, url_prefix="/api/actions")


def run_make(path, action):
    try:
        result = subprocess.run(["make", "-s", action], cwd=path,
                                capture_output=True, text=True, timeout=120)
    except subprocess.TimeoutExpired:
        return fail("Command timed out.", 408)
    except OSError as error:
        return fail(str(error), 500)
    return jsonify({"success": result.returncode == 0,
                    "output": result.stdout + result.stderr,
                    "returncode": result.returncode})


@bp.route("/make", methods=["POST"])
def make():
    action = json_body().get("action")
    if action not in ("re", "fclean"):
        return fail("Invalid make command.")
    project = current_project()
    if project is None:
        return fail("No project selected.", 404)
    if not os.path.isfile(os.path.join(project["path"], "Makefile")):
        return fail("No Makefile found in this project.")
    return run_make(project["path"], action)
