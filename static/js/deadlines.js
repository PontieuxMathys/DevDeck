import { el } from "./dom.js";
import { daysRemaining, projectStatus } from "./dates.js";

export const indicator = (project) =>
    el("span", { className: `deadline-indicator status-${projectStatus(project)}` });

function deadlineItem(project) {
    const days = daysRemaining(project.deadline);
    const remaining = el("span", {
        className: days <= 3 ? "deadline-remaining urgent" : "deadline-remaining",
        textContent: days === 0 ? "Today" : `D-${days}`
    });
    return el("div", { className: "deadline-item" },
        el("div", { className: "deadline-info" },
            el("h3", { textContent: project.name.toUpperCase() }),
            el("p", { textContent: project.deadline.split("-").reverse().join("/") })),
        el("div", { className: "deadline-status" }, remaining, indicator(project)));
}

export function showDeadlines(projects) {
    const upcoming = projects
        .filter((project) => daysRemaining(project.deadline) >= 0)
        .sort((a, b) => a.deadline.localeCompare(b.deadline));
    const items = upcoming.length
        ? upcoming.map(deadlineItem)
        : [el("p", { className: "empty-state", textContent: "No upcoming deadlines." })];
    document.querySelector(".deadline-list").replaceChildren(
        el("p", { className: "muted", textContent: "Upcoming deadlines" }), ...items);
}
