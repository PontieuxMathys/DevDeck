import { api } from "./api.js";
import { byId } from "./dom.js";
import { colorAt, legendItem } from "./legend.js";

function hoveredProject(donut, event, projects, total) {
    const rect = donut.getBoundingClientRect();
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = event.clientY - rect.top - rect.height / 2;
    const distance = Math.hypot(dx, dy);
    const radius = Math.min(rect.width, rect.height) / 2;
    if (distance < radius * 0.45 || distance > radius)
        return null;
    const degrees = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
    let remaining = degrees / 360 * total;
    return projects.find((project) => (remaining -= project.commits) < 0);
}

function bindTooltip(donut, projects, total) {
    const tooltip = byId("donut-tooltip");
    const hide = () => tooltip.style.display = "none";
    donut.onmouseleave = hide;
    donut.onmousemove = (event) => {
        const project = hoveredProject(donut, event, projects, total);
        if (!project) {
            hide();
            return;
        }
        tooltip.textContent = `${project.name.toUpperCase()} : ${project.commits} commits`;
        Object.assign(tooltip.style, {
            display: "block",
            left: `${event.clientX + 12}px`,
            top: `${event.clientY + 12}px`
        });
    };
}

function gradient(projects, total) {
    let end = 0;
    const slices = projects.map((project, i) => {
        const start = end;
        end += project.commits / total * 100;
        return `${colorAt(i)} ${start}% ${end}%`;
    });
    return `conic-gradient(${slices.join(", ")})`;
}

export async function loadProjectDonut() {
    const donut = byId("project-donut");
    const empty = byId("project-graph-empty");
    try {
        const data = await api("/api/project-stats");
        const projects = data.projects.filter((project) => project.commits > 0);
        const total = projects.reduce((sum, project) => sum + project.commits, 0);
        byId("project-total").textContent = total;
        empty.style.display = total ? "none" : "block";
        if (!total) {
            donut.style.background = "var(--edge)";
            empty.textContent = "No commits available.";
            return;
        }
        donut.style.background = gradient(projects, total);
        byId("project-legend").replaceChildren(...projects.map((project, i) =>
            legendItem("project-legend-item", colorAt(i),
                `${project.name.toUpperCase()} (${project.commits})`)));
        bindTooltip(donut, projects, total);
    } catch (error) {
        console.error("Project graph error:", error);
        empty.textContent = "Unable to load project data.";
        empty.style.display = "block";
    }
}
