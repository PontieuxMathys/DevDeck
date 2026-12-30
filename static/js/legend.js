import { el } from "./dom.js";

const PALETTE = ["#18534F", "#6FB394", "#D9B45B", "#3E7CB1", "#C8664F", "#7D6B91", "#8A9A5B"];

export const colorAt = (index) => PALETTE[index % PALETTE.length];

export function legendItem(className, color, text) {
    const dot = el("span", { className: "legend-dot" });
    dot.style.backgroundColor = color;
    return el("div", { className }, dot, el("span", { textContent: text }));
}
