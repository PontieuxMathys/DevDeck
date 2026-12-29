from flask import Flask, jsonify, render_template, request
from utils.git_utils import (
    get_recent_commits,
    get_commits_today,
    get_commits_to_pull,
    get_uncommitted_files,
    get_branches,
    commit_and_push
)
from utils.project_utils import (
    load_projects,
    get_selected_project,
    add_project,
    select_project,
    delete_project,
    update_project,
    get_commit_settings,
    update_commit_settings
)
import subprocess
import os
import uuid
from datetime import datetime, timedelta


app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/test", methods=["POST"])
def test():
    return jsonify({"message": "Serveur connecté"})


@app.route("/api/commits")
def commits():
    project = get_selected_project(load_projects())

    if project is None:
        return jsonify([])

    commits_list = get_recent_commits(project["path"])
    return jsonify(commits_list)


@app.route("/api/stats")
def stats():
    project = get_selected_project(load_projects())

    if project is None:
        return jsonify({
            "commits_today": 0,
            "to_pull": None,
            "uncommitted": 0
        })

    project_path = project["path"]

    return jsonify({
        "commits_today": get_commits_today(project_path),
        "to_pull": get_commits_to_pull(project_path),
        "uncommitted": get_uncommitted_files(project_path)
    })


@app.route("/api/projects")
def projects():
    return jsonify(load_projects())


@app.route("/api/projects/selected")
def select_projects():
    return jsonify(get_selected_project(load_projects()))


@app.route("/api/projects/select", methods=["POST"])
def select_project_route():
    data = request.get_json()

    if not isinstance(data, dict) or not data.get("project_id"):
        return jsonify({"success": False}), 400

    if not select_project(load_projects(), data["project_id"]):
        return jsonify({"success": False}), 400

    return jsonify({"success": True})


@app.route("/api/projects/add", methods=["POST"])
def add_project_route():
    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({"success": False}), 400

    name = data.get("name", "").strip()
    path = data.get("path", "").strip()
    start_date = data.get("start_date", "")
    deadline = data.get("deadline", "")

    if not name or not path or not start_date or not deadline:
        return jsonify({"success": False}), 400

    if not os.path.isdir(path):
        return jsonify({
            "success": False,
            "error": "Invalid path"
        }), 400

    try:
        start = datetime.strptime(start_date, "%Y-%m-%d")
        end = datetime.strptime(deadline, "%Y-%m-%d")
    except ValueError:
        return jsonify({"success": False}), 400

    if end < start:
        return jsonify({"success": False}), 400

    project = {
        "id": uuid.uuid4().hex,
        "name": name,
        "path": path,
        "start_date": start_date,
        "deadline": deadline
    }

    projects_data = load_projects()
    add_project(projects_data, project)

    return jsonify({
        "success": True,
        "project": project
    })


@app.route("/api/projects/update", methods=["POST"])
def update_project_route():
    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "error": "Invalid request."
        }), 400

    project_id = data.get("project_id", "")
    name = data.get("name", "").strip()
    path = data.get("path", "").strip()
    start_date = data.get("start_date", "")
    deadline = data.get("deadline", "")

    if not all(isinstance(value, str) for value in (
        project_id, name, path, start_date, deadline
    )):
        return jsonify({
            "success": False,
            "error": "Invalid project information."
        }), 400

    if not project_id or not name or not path:
        return jsonify({
            "success": False,
            "error": "Please complete all project fields."
        }), 400

    if not os.path.isdir(path):
        return jsonify({
            "success": False,
            "error": "Repository path does not exist."
        }), 400

    try:
        start = datetime.strptime(start_date, "%Y-%m-%d")
        end = datetime.strptime(deadline, "%Y-%m-%d")
    except ValueError:
        return jsonify({
            "success": False,
            "error": "Invalid project dates."
        }), 400

    if end < start:
        return jsonify({
            "success": False,
            "error": "Deadline cannot be before the start date."
        }), 400

    projects_data = load_projects()
    updates = {
        "name": name,
        "path": path,
        "start_date": start_date,
        "deadline": deadline
    }

    if not update_project(projects_data, project_id, updates):
        return jsonify({
            "success": False,
            "error": "Project not found."
        }), 404

    return jsonify({"success": True})


@app.route("/api/projects/delete", methods=["POST"])
def delete_project_route():
    data = request.get_json()

    if not isinstance(data, dict) or not data.get("project_id"):
        return jsonify({"success": False}), 400

    projects_data = load_projects()

    if not delete_project(projects_data, data["project_id"]):
        return jsonify({"success": False}), 404

    return jsonify({"success": True})


@app.route("/api/commit-settings", methods=["GET"])
def commit_settings():
    project = get_selected_project(load_projects())

    if project is None:
        return jsonify({"error": "No project selected"}), 404

    return jsonify(get_commit_settings(project))


@app.route("/api/commit-settings", methods=["POST"])
def update_commit_settings_route():
    project = get_selected_project(load_projects())

    if project is None:
        return jsonify({"success": False}), 404

    settings = request.get_json()

    if not isinstance(settings, dict):
        return jsonify({"success": False}), 400

    if not update_commit_settings(project, settings):
        return jsonify({"success": False}), 400

    return jsonify({"success": True})


@app.route("/api/branches")
def branches():
    project = get_selected_project(load_projects())

    if project is None:
        return jsonify([])

    return jsonify(get_branches(project["path"]))


@app.route("/api/commit-push", methods=["POST"])
def commit_push_route():
    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "error": "Invalid request."
        }), 400

    project = get_selected_project(load_projects())

    if project is None:
        return jsonify({
            "success": False,
            "error": "No project selected."
        }), 404

    branch = data.get("branch", "")
    commit_type = data.get("type", "")
    description = data.get("description", "")

    if not all(isinstance(value, str) for value in (
        branch, commit_type, description
    )):
        return jsonify({
            "success": False,
            "error": "Invalid commit information."
        }), 400

    branch = branch.strip()
    commit_type = commit_type.strip()
    description = description.strip()

    settings = get_commit_settings(project)
    identifier = settings.get("identifier", "").strip()
    allowed_types = settings.get("types", [])

    if not isinstance(allowed_types, list):
        return jsonify({
            "success": False,
            "error": "Invalid commit settings."
        }), 400

    if not identifier or not branch or not commit_type or not description:
        return jsonify({
            "success": False,
            "error": "Please complete all commit fields and configure your identifier."
        }), 400

    if commit_type not in allowed_types:
        return jsonify({
            "success": False,
            "error": "Invalid commit type."
        }), 400

    convention = settings.get("convention", "epitech")

    if convention == "epitech":
        message = (
            "[" + identifier + "][" + branch + "] "
            + commit_type + ": " + description
        )
    elif convention == "conventional":
        message = commit_type + ": " + description
    else:
        return jsonify({
            "success": False,
            "error": "The selected commit convention is not supported yet."
        }), 400

    result = commit_and_push(
        project["path"],
        message,
        branch
    )

    status = 200 if result.get("success") else 400
    return jsonify(result), status

@app.route("/api/actions/make", methods=["POST"])
def make_action():
    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "error": "Invalid request."
        }), 400

    action = data.get("action")

    if action not in ("re", "fclean"):
        return jsonify({
            "success": False,
            "error": "Invalid make command."
        }), 400

    project = get_selected_project(load_projects())

    if project is None:
        return jsonify({
            "success": False,
            "error": "No project selected."
        }), 404

    project_path = project["path"]

    if not os.path.isdir(project_path):
        return jsonify({
            "success": False,
            "error": "Project directory does not exist."
        }), 400

    makefile = os.path.join(project_path, "Makefile")

    if not os.path.isfile(makefile):
        return jsonify({
            "success": False,
            "error": "No Makefile found in this project."
        }), 400

    try:
        result = subprocess.run(
            ["make", "-s", action],
            cwd=project_path,
            capture_output=True,
            text=True,
            timeout=120
        )

    except subprocess.TimeoutExpired:
        return jsonify({
            "success": False,
            "error": "Command timed out."
        }), 408

    except OSError as error:
        return jsonify({
            "success": False,
            "error": str(error)
        }), 500

    return jsonify({
        "success": result.returncode == 0,
        "output": result.stdout + result.stderr,
        "returncode": result.returncode
    })

@app.route("/api/weekly-activity")
def weekly_activity():
    data = load_projects()
    projects = data.get("projects", [])

    today = datetime.now().date()
    first_day = today - timedelta(days=6)

    days = {}

    for i in range(7):
        day = first_day + timedelta(days=i)
        days[day.strftime("%Y-%m-%d")] = {}

    for project in projects:
        name = project.get("name", "Unknown")
        path = project.get("path", "")

        if not path:
            continue

        try:
            result = subprocess.run(
                [
                    "git",
                    "log",
                    "--since=" + first_day.isoformat() + " 00:00:00",
                    "--until=" + today.isoformat() + " 23:59:59",
                    "--format=%ad",
                    "--date=format:%Y-%m-%d"
                ],
                cwd=path,
                capture_output=True,
                text=True,
                timeout=10
            )

            if result.returncode != 0:
                continue

            for line in result.stdout.splitlines():
                day = line.strip()

                if day in days:
                    days[day][name] = (
                        days[day].get(name, 0) + 1
                    )

        except (OSError, subprocess.TimeoutExpired):
            continue

    return jsonify({
        "days": days
    })

@app.route("/api/project-stats")
def project_stats():
    data = load_projects()
    projects = data.get("projects", [])
    results = []

    for project in projects:
        name = project.get("name", "Unknown")
        path = project.get("path", "")

        if not path:
            continue

        try:
            result = subprocess.run(
                ["git", "rev-list", "--count", "HEAD"],
                cwd=path,
                capture_output=True,
                text=True,
                timeout=10
            )

            if result.returncode != 0:
                continue

            count = int(result.stdout.strip())

            results.append({
                "name": name,
                "commits": count
            })

        except (OSError, ValueError, subprocess.TimeoutExpired):
            continue

    return jsonify({
        "projects": results
    })

if __name__ == "__main__":
    # Local only by default. DEVDECK_HOST=0.0.0.0 opens it to your network.
    host = os.environ.get("DEVDECK_HOST", "127.0.0.1")
    app.run(host=host, port=5000)