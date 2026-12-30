import { api } from "./api.js";
import { byId, el } from "./dom.js";
import { daysRemaining } from "./dates.js";
import { indicator, showDeadlines } from "./deadlines.js";

const FIELDS = { name: "name", path: "path", start_date: "start", deadline: "deadline" };

const readForm = (prefix) => Object.fromEntries(Object.entries(FIELDS)
    .map(([key, id]) => [key, byId(`${prefix}-${id}`).value.trim()]));

async function send(url, body) {
    try {
        await api(url, body);
        location.reload();
    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

function openEdit(project) {
    byId("edit-project-id").value = project.id;
    for (const [key, id] of Object.entries(FIELDS))
        byId(`edit-project-${id}`).value = project[key];
    byId("project-form-container").classList.add("hidden");
    byId("edit-project-container").classList.remove("hidden");
}

const button = (className, textContent, onclick) =>
    el("button", { type: "button", className, textContent, onclick });

function projectItem(project) {
    const days = daysRemaining(project.deadline);
    const remove = () => {
        if (confirm("Are you sure you want to delete this project?"))
            send("/api/projects/delete", { project_id: project.id });
    };
    return el("div", { className: "project-item" },
        el("div", { className: "project-info" },
            el("h3", { textContent: project.name.toUpperCase() }),
            el("div", { className: "project-dates" },
                el("p", { textContent: `Start date: ${project.start_date}` }),
                el("p", { textContent: `Deadline: ${project.deadline}` }),
                el("p", { textContent: `Days remaining: ${days < 0 ? "Deadline exceeded" : days}` }))),
        el("div", { className: "project-actions" },
            indicator(project),
            button("edit-project", "Edit", () => openEdit(project)),
            button("delete-project", "Delete", remove)));
}

async function loadProjects() {
    const { projects, selected_project } = await api("/api/projects");
    const selector = byId("project-selector");
    selector.append(...projects.map((p) => new Option(p.name.toUpperCase(), p.id)));
    selector.value = selected_project || "";
    if (projects.length)
        byId("projects-list").replaceChildren(...projects.map(projectItem));
    showDeadlines(projects);
}

export function initProjects() {
    const addPanel = byId("project-form-container");
    byId("project-selector").onchange = (event) =>
        send("/api/projects/select", { project_id: event.target.value });
    byId("add-project-button").onclick = () => addPanel.classList.remove("hidden");
    byId("cancel-project").onclick = () => addPanel.classList.add("hidden");
    byId("cancel-edit-project").onclick = () => {
        byId("edit-project-container").classList.add("hidden");
        byId("edit-project-form").reset();
    };
    byId("project-form").onsubmit = (event) => {
        event.preventDefault();
        send("/api/projects/add", readForm("project"));
    };
    byId("edit-project-form").onsubmit = (event) => {
        event.preventDefault();
        send("/api/projects/update",
            { project_id: byId("edit-project-id").value, ...readForm("edit-project") });
    };
    loadProjects().catch((error) => console.error("Failed to load projects:", error));
}
