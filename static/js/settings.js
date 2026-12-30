import { api } from "./api.js";
import { byId, el, fillSelect } from "./dom.js";

let types = [];

function removeType(index) {
    types.splice(index, 1);
    showTypes();
}

function showTypes() {
    byId("commit-types-list").replaceChildren(...types.map((type, index) =>
        el("div", { className: "commit-type-item" },
            el("span", { textContent: type }),
            el("button", {
                type: "button",
                className: "delete-project",
                textContent: "Delete",
                onclick: () => removeType(index)
            }))));
}

export async function loadSettings() {
    try {
        const settings = await api("/api/commit-settings");
        byId("commit-convention").value = settings.convention || "epitech";
        byId("commit-identifier").value = settings.identifier || "";
        types = settings.types || [];
        showTypes();
        const branches = await api("/api/branches");
        const select = byId("default-branch");
        fillSelect(select, branches, settings.default_branch);
        if (!branches.length)
            select.add(new Option("No branches available", ""));
    } catch (error) {
        console.error("Failed to load commit settings:", error);
    }
}

async function saveSettings(event) {
    event.preventDefault();
    try {
        await api("/api/commit-settings", {
            convention: byId("commit-convention").value,
            identifier: byId("commit-identifier").value.trim(),
            default_branch: byId("default-branch").value,
            types
        });
        alert("Commit settings saved successfully.");
    } catch (error) {
        console.error("Save settings error:", error);
        alert("Failed to save commit settings.");
    }
}

function addType() {
    const input = byId("new-commit-type");
    const type = input.value.trim();
    if (!type)
        return;
    if (types.includes(type)) {
        alert("This commit type already exists.");
        return;
    }
    types.push(type);
    input.value = "";
    showTypes();
}

export function initSettings() {
    byId("commit-settings-form").onsubmit = saveSettings;
    byId("add-commit-type").onclick = addType;
}
