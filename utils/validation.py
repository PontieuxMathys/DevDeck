import os
from datetime import datetime

FIELDS = ("name", "path", "start_date", "deadline")


def check_dates(start_date, deadline):
    try:
        start = datetime.strptime(start_date, "%Y-%m-%d")
        end = datetime.strptime(deadline, "%Y-%m-%d")
    except ValueError:
        return "Invalid project dates."
    if end < start:
        return "Deadline cannot be before the start date."
    return None


def read_project_fields(data):
    values = [data.get(key, "") for key in FIELDS]
    if not all(isinstance(v, str) and v.strip() for v in values):
        return None, "Please complete all project fields."
    fields = {key: v.strip() for key, v in zip(FIELDS, values)}
    if not os.path.isdir(fields["path"]):
        return None, "Repository path does not exist."
    error = check_dates(fields["start_date"], fields["deadline"])
    return (None, error) if error else (fields, None)
