import { api } from "./api.js";
import { byId, el } from "./dom.js";

async function loadCommits() {
    const commits = await api("/api/commits");
    byId("commits-list").replaceChildren(...commits.map((commit) => el("div", {},
        el("h3", { textContent: commit.message }),
        el("p", { textContent: commit.author }),
        el("p", { textContent: commit.date }))));
}

async function loadStats() {
    const stats = await api("/api/stats");
    byId("commits-today").textContent = stats.commits_today;
    byId("to-pull").textContent = stats.to_pull ?? "--";
    byId("uncommitted").textContent = stats.uncommitted;
}

export function refreshGit() {
    loadCommits().catch((error) => console.error("Failed to load commits:", error));
    loadStats().catch((error) => console.error("Failed to load Git statistics:", error));
}
