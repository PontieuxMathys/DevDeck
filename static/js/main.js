import { initActions } from "./actions.js";
import { initCommitModal } from "./commitModal.js";
import { initFocusTimer } from "./focusTimer.js";
import { refreshGit } from "./git.js";
import { initNavigation } from "./navigation.js";
import { loadProjectDonut } from "./projectDonut.js";
import { initProjects } from "./projects.js";
import { initSettings, loadSettings } from "./settings.js";
import { loadWeeklyChart } from "./weeklyChart.js";

initNavigation({ settings: loadSettings });
initProjects();
initSettings();
initCommitModal(refreshGit);
initActions();
initFocusTimer();
refreshGit();
loadWeeklyChart();
loadProjectDonut();
