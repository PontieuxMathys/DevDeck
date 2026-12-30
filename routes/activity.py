import subprocess
from datetime import date, timedelta

from flask import Blueprint, jsonify

from utils.git_utils import run_git
from utils.project_utils import load_projects

bp = Blueprint("activity", __name__, url_prefix="/api")


def git_lines(project, *args):
    if not project.get("path"):
        return []
    try:
        result = run_git(project["path"], *args)
    except (OSError, subprocess.TimeoutExpired):
        return []
    return result.stdout.splitlines() if result.returncode == 0 else []


def add_project_activity(days, project, first_day):
    name = project.get("name", "Unknown")
    for day in git_lines(project, "log", f"--since={first_day} 00:00:00",
                         "--format=%ad", "--date=format:%Y-%m-%d"):
        if day in days:
            days[day][name] = days[day].get(name, 0) + 1


@bp.route("/weekly-activity")
def weekly_activity():
    first_day = date.today() - timedelta(days=6)
    days = {str(first_day + timedelta(days=i)): {} for i in range(7)}
    for project in load_projects()["projects"]:
        add_project_activity(days, project, first_day)
    return jsonify({"days": days})


@bp.route("/project-stats")
def project_stats():
    results = []
    for project in load_projects()["projects"]:
        lines = git_lines(project, "rev-list", "--count", "HEAD")
        if lines:
            results.append({"name": project.get("name", "Unknown"),
                            "commits": int(lines[0])})
    return jsonify({"projects": results})
