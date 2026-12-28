import subprocess

def get_recent_commits(project_path):
    result = subprocess.run(
        [
            "git",
            "log",
            "-5",
            "--date=format:%d/%m/%Y %H:%M",
            "--pretty=format:%an|%ad|%s"],
        capture_output=True,
        text=True,
        check=True,
        cwd=project_path
    )
    lines = result.stdout.splitlines()
    commits = []
    for line in lines:
        parts = line.split("|")
        commit = {
            "author": parts[0],
            "date": parts[1],
            "message": parts[2]
        }
        commits.append(commit)
    return commits

def get_commits_today(project_path):
    result = subprocess.run(
        [
            "git",
            "rev-list",
            "--count",
            "--since=midnight",
            "HEAD"
        ],
        capture_output=True,
        text=True,
        check=True,
        cwd=project_path
    )
    return int(result.stdout.strip())

def get_commits_to_pull(project_path):
    result = subprocess.run(
        [
            "git",
            "rev-list",
            "--count",
            "HEAD..@{upstream}"
        ],
        capture_output=True,
        text=True,
        cwd=project_path
    )

    if result.returncode != 0:
        return None

    return int(result.stdout.strip())

def get_uncommitted_files(project_path):
    result = subprocess.run(
        [
            "git",
            "status",
            "--porcelain",
        ],
        capture_output=True,
        text=True,
        check=True,
        cwd=project_path
    )

    return len(result.stdout.splitlines())

def commit_and_push(project_path, message, branch):
    branches = get_branches(project_path)

    if branch not in branches:
        return {
            "success": False,
            "error": "Selected branch does not exist."
        }

    switch_result = subprocess.run(
        ["git", "switch", branch],
        capture_output=True,
        text=True,
        cwd=project_path
    )

    if switch_result.returncode != 0:
        return {
            "success": False,
            "error": switch_result.stderr
        }

    add_result = subprocess.run(
        ["git", "add", "-A"],
        capture_output=True,
        text=True,
        cwd=project_path
    )

    if add_result.returncode != 0:
        return {
            "success": False,
            "error": add_result.stderr
        }

    status_result = subprocess.run(
        ["git", "diff", "--cached", "--quiet"],
        capture_output=True,
        text=True,
        cwd=project_path
    )

    if status_result.returncode == 0:
        return {
            "success": False,
            "error": "No changes to commit."
        }

    if status_result.returncode != 1:
        return {
            "success": False,
            "error": status_result.stderr
        }

    commit_result = subprocess.run(
        ["git", "commit", "-m", message],
        capture_output=True,
        text=True,
        cwd=project_path
    )

    if commit_result.returncode != 0:
        return {
            "success": False,
            "error": commit_result.stderr
        }

    push_result = subprocess.run(
        ["git", "push", "-u", "origin", branch],
        capture_output=True,
        text=True,
        cwd=project_path
    )

    if push_result.returncode != 0:
        return {
            "success": False,
            "error": push_result.stderr
        }

    return {
        "success": True,
        "message": "Commit and push successful."
    }

def get_branches(project_path):
    result = subprocess.run(
        [
            "git",
            "branch",
            "--format=%(refname:short)"
        ],
        capture_output=True,
        text=True,
        cwd=project_path
    )

    if result.returncode != 0:
        return []

    return result.stdout.splitlines()