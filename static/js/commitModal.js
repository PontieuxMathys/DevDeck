import { api } from "./api.js";
import { byId, fillSelect } from "./dom.js";

let settings = {};

function updatePreview() {
    const branch = byId("commit-branch").value;
    const type = byId("commit-type").value;
    const description = byId("commit-description").value.trim();
    const prefix = settings.convention === "conventional"
        ? type
        : `[${(settings.identifier || "").trim()}][${branch}] ${type}`;
    byId("commit-message-preview").textContent = `${prefix}: ${description}`;
}

async function open() {
    try {
        settings = await api("/api/commit-settings");
        const branches = await api("/api/branches");
        byId("commit-description").value = "";
        fillSelect(byId("commit-type"), settings.types);
        fillSelect(byId("commit-branch"), branches, settings.default_branch);
        byId("commit-modal").classList.remove("hidden");
        updatePreview();
    } catch (error) {
        console.error("Commit modal error:", error);
        alert("Failed to load commit settings.");
    }
}

const close = () => byId("commit-modal").classList.add("hidden");

async function submit(event, onSuccess) {
    event.preventDefault();
    const button = event.target.querySelector('button[type="submit"]');
    const label = button.textContent;
    button.disabled = true;
    button.textContent = "Committing...";
    try {
        const data = await api("/api/commit-push", {
            branch: byId("commit-branch").value,
            type: byId("commit-type").value,
            description: byId("commit-description").value.trim()
        });
        alert(data.message);
        close();
        onSuccess();
    } catch (error) {
        console.error("Commit and push error:", error);
        alert(error.message);
    } finally {
        button.disabled = false;
        button.textContent = label;
    }
}

export function initCommitModal(onSuccess) {
    byId("commit-push-button").onclick = open;
    byId("close-commit-modal").onclick = close;
    byId("commit-modal").onclick = (event) => {
        if (event.target.id === "commit-modal")
            close();
    };
    byId("commit-form").oninput = updatePreview;
    byId("commit-form").onsubmit = (event) => submit(event, onSuccess);
}
