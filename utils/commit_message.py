def build_message(settings, data):
    values = [data.get(key, "") for key in ("branch", "type", "description")]
    if not all(isinstance(v, str) and v.strip() for v in values):
        return None, "Please complete all commit fields."
    branch, kind, description = [v.strip() for v in values]
    identifier = settings.get("identifier", "").strip()
    if not identifier:
        return None, "Please configure your identifier."
    if kind not in settings.get("types", []):
        return None, "Invalid commit type."
    convention = settings.get("convention", "epitech")
    if convention == "epitech":
        return f"[{identifier}][{branch}] {kind}: {description}", None
    if convention == "conventional":
        return f"{kind}: {description}", None
    return None, "The selected commit convention is not supported yet."
