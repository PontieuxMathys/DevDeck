import { byId } from "./dom.js";

const STORAGE_KEY = "devdeck-focus-time";
let state = { date: todayKey(), elapsed: 0, startTime: null };

function todayKey() {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

const elapsedSeconds = () => state.startTime === null
    ? state.elapsed
    : state.elapsed + Math.floor((Date.now() - state.startTime) / 1000);

function render() {
    const total = elapsedSeconds();
    byId("focus-time").textContent = [total / 3600, (total % 3600) / 60, total % 60]
        .map((part) => String(Math.floor(part)).padStart(2, "0"))
        .join(":");
    byId("focus-start").disabled = state.startTime !== null;
    byId("focus-pause").disabled = state.startTime === null;
}

function update(changes) {
    state = { ...state, ...changes };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    render();
}

function load() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (saved?.date === state.date)
            state = saved;
    } catch (error) {
        console.error("Failed to load focus time:", error);
    }
}

function tick() {
    if (state.date !== todayKey())
        update({ date: todayKey(), elapsed: 0, startTime: null });
    else
        render();
}

export function initFocusTimer() {
    byId("focus-start").onclick = () => update({ startTime: Date.now() });
    byId("focus-pause").onclick = () => update({ elapsed: elapsedSeconds(), startTime: null });
    byId("focus-reset").onclick = () => {
        if (confirm("Reset today's focus time?"))
            update({ elapsed: 0, startTime: null });
    };
    load();
    render();
    setInterval(tick, 1000);
}
