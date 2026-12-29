import json

def load_projects():
    try:
        with open("projects.json", "r") as file:
            return json.load(file)
    except FileNotFoundError:
        # First launch: projects.json is not in the repository
        data = {"selected_project": None, "projects": []}
        save_projects(data)
        return data

def save_projects(data):
    with open("projects.json", "w") as file:
        json.dump(data, file, indent=4)

def add_project(data, project):
    data["projects"].append(project)
    save_projects(data)

def select_project(data, project_id):
    for project in data["projects"]:
        if project["id"] == project_id:
            data["selected_project"] = project_id
            save_projects(data)
            return True
    return False

def get_selected_project(data):
    selected_id = data["selected_project"]

    for project in data["projects"]:
        if project["id"] == selected_id:
            return project
    return None

def delete_project(data, project_id):
    for project in data["projects"]:
        if project["id"] == project_id:
            data["projects"].remove(project)

            if data["selected_project"] == project_id:
                if data["projects"]:
                    data["selected_project"] = data["projects"][0]["id"]
                else:
                    data["selected_project"] = None

            save_projects(data)
            return True

    return False

def get_commit_settings(project):
    settings = project.get("commit_settings")

    if settings is None:
        settings = {
            "convention": "epitech",
            "identifier": "",
            "default_branch": "main",
            "types": [
                "feat",
                "fix",
                "refactor",
                "docs",
                "style",
                "test"
            ]
        }

        project["commit_settings"] = settings

    return settings


def update_commit_settings(project, settings):
    project["commit_settings"] = settings

    data = load_projects()
    for current_project in data["projects"]:
        if current_project["id"] == project["id"]:
            current_project["commit_settings"] = settings
            save_projects(data)
            return True

    return False

def update_project(data, project_id, updates):
    for project in data["projects"]:
        if project["id"] == project_id:
            project["name"] = updates["name"]
            project["path"] = updates["path"]
            project["start_date"] = updates["start_date"]
            project["deadline"] = updates["deadline"]
            save_projects(data)
            return True

    return False