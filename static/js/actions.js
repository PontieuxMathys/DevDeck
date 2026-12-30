import { api } from "./api.js";
import { byId } from "./dom.js";

const RELEVANT = /\bwarning:|\berror:|undefined reference|multiple definition|collect2:|make: \*\*\*/i;
const WARNINGS = /\bwarning:/gi;
const ERRORS = /\berror:|undefined reference|multiple definition|collect2:/gi;
const BUTTONS = { re: "make-re-button", fclean: "make-fclean-button" };
const SUCCESS = { re: "✓ Compilation successful!", fclean: "✓ Cleanup successful!" };

const setDisabled = (disabled) =>
    Object.values(BUTTONS).forEach((id) => byId(id).disabled = disabled);

const count = (text, pattern) => (text.match(pattern) || []).length;

function showResult(output, warnings, errors) {
    byId("action-output").textContent = output;
    byId("warning-count").textContent = warnings;
    byId("error-count").textContent = errors;
}

async function runMake(action) {
    if (!confirm(`Are you sure you want to run make ${action}?`))
        return;
    setDisabled(true);
    byId("action-result").classList.remove("hidden");
    showResult("", 0, 0);
    try {
        const { output = "" } = await api("/api/actions/make", { action });
        const lines = output.split("\n").filter((line) => RELEVANT.test(line));
        showResult(lines.join("\n") || SUCCESS[action],
            count(output, WARNINGS), count(output, ERRORS));
    } catch (error) {
        showResult(error.message, 0, 1);
    } finally {
        setDisabled(false);
    }
}

export function initActions() {
    for (const [action, id] of Object.entries(BUTTONS))
        byId(id).onclick = () => runMake(action);
}
