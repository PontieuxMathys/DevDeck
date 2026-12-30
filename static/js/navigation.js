import { byId } from "./dom.js";

const PAGES = ["dashboard", "projects", "settings"];

export function initNavigation(onShow) {
    for (const name of PAGES) {
        byId(`${name}-tab`).onclick = () => {
            for (const other of PAGES) {
                byId(`${other}-page`).classList.toggle("hidden", other !== name);
                byId(`${other}-tab`).classList.toggle("active", other === name);
            }
            onShow[name]?.();
        };
    }
}
