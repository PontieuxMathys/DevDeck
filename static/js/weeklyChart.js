import { api } from "./api.js";
import { byId, el } from "./dom.js";
import { colorAt, legendItem } from "./legend.js";

const sum = (day) => Object.values(day).reduce((total, count) => total + count, 0);
const message = (textContent) => el("p", { className: "muted", textContent });

function segment(name, count, max, color) {
    const node = el("div", { className: "bar-segment" });
    node.style.height = `${count / max * 140}px`;
    node.style.backgroundColor = color;
    node.dataset.tooltip = `${name.toUpperCase()} : ${count} commit(s)`;
    return node;
}

function dayColumn([date, day], names, max) {
    const segments = names.flatMap((name, i) =>
        day[name] ? [segment(name, day[name], max, colorAt(i))] : []);
    const label = new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", { weekday: "short" });
    return el("div", { className: "day" },
        el("div", { className: "bar-stack" }, ...segments),
        el("span", { textContent: label }));
}

export async function loadWeeklyChart() {
    const chart = byId("weekly-chart");
    try {
        const { days } = await api("/api/weekly-activity");
        const names = [...new Set(Object.values(days).flatMap(Object.keys))].sort();
        const max = Math.max(...Object.values(days).map(sum), 1);
        if (!names.length) {
            chart.replaceChildren(message("No commits this week."));
            return;
        }
        chart.replaceChildren(...Object.entries(days).map((entry) => dayColumn(entry, names, max)));
        byId("weekly-legend").replaceChildren(...names.map((name, i) =>
            legendItem("legend-item", colorAt(i), name.toUpperCase())));
    } catch (error) {
        console.error("Weekly activity error:", error);
        chart.replaceChildren(message("Unable to load weekly activity."));
    }
}
