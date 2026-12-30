import subprocess


def run_git(path, *args, check=False):
    return subprocess.run(["git", *args], cwd=path, capture_output=True,
                          text=True, check=check, timeout=60)


def get_recent_commits(path):
    output = run_git(path, "log", "-5", "--date=format:%d/%m/%Y %H:%M",
                     "--pretty=format:%an|%ad|%s", check=True).stdout
    keys = ("author", "date", "message")
    return [dict(zip(keys, line.split("|", 2))) for line in output.splitlines()]


def get_commits_today(path):
    return int(run_git(path, "rev-list", "--count", "--since=midnight",
                       "HEAD", check=True).stdout)


def get_commits_to_pull(path):
    result = run_git(path, "rev-list", "--count", "HEAD..@{upstream}")
    return int(result.stdout) if result.returncode == 0 else None


def get_uncommitted_files(path):
    return len(run_git(path, "status", "--porcelain", check=True).stdout.splitlines())


def get_branches(path):
    result = run_git(path, "branch", "--format=%(refname:short)")
    return result.stdout.splitlines() if result.returncode == 0 else []


def stage_changes(path, branch):
    for args in (("switch", branch), ("add", "-A")):
        result = run_git(path, *args)
        if result.returncode != 0:
            return result.stderr
    if run_git(path, "diff", "--cached", "--quiet").returncode == 0:
        return "No changes to commit."
    return None


def commit_and_push(path, message, branch):
    if branch not in get_branches(path):
        return {"success": False, "error": "Selected branch does not exist."}
    error = stage_changes(path, branch)
    if error:
        return {"success": False, "error": error}
    for args in (("commit", "-m", message), ("push", "-u", "origin", branch)):
        result = run_git(path, *args)
        if result.returncode != 0:
            return {"success": False, "error": result.stderr}
    return {"success": True, "message": "Commit and push successful."}
