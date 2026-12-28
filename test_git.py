from utils.project_utils import (
    load_projects,
    add_project,
    select_project
)
from utils.project_utils import get_selected_project

data = load_projects()

project = {
    "id": "my_hunter",
    "name": "my_hunter",
    "path": "/home/user/projects/my_hunter",
    "start_date": "2026-12-28",
    "deadline": "2027-01-15"
}

add_project(data, project)

data = load_projects()

selected = get_selected_project(data)

print("Selected project:", selected)