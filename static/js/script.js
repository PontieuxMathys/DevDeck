// ---------- Git Commits ----------

const button = document.getElementById("test-button");
const result = document.getElementById("result");
const commitsList = document.getElementById("commits-list");

function loadCommits() {
    fetch("/api/commits")
        .then(function(response) {
            return response.json();
        })
        .then(function(commits) {
            commitsList.innerHTML = "";

            commits.forEach(function(commit) {
                const commitElement = document.createElement("div");
                const messageElement = document.createElement("h3");
                const authorElement = document.createElement("p");
                const dateElement = document.createElement("p");

                messageElement.textContent = commit.message;
                authorElement.textContent = commit.author;
                dateElement.textContent = commit.date;

                commitElement.appendChild(messageElement);
                commitElement.appendChild(authorElement);
                commitElement.appendChild(dateElement);

                commitsList.appendChild(commitElement);
            });
        })
        .catch(function(error) {
            console.error("Failed to load commits:", error);
        });
}


// ---------- Git Statistics ----------

const commitsToday = document.getElementById("commits-today");
const toPull = document.getElementById("to-pull");
const uncommitted = document.getElementById("uncommitted");

function loadStats() {
    fetch("/api/stats")
        .then(function(response) {
            return response.json();
        })
        .then(function(stats) {
            commitsToday.textContent = stats.commits_today;
            toPull.textContent = stats.to_pull ?? "--";
            uncommitted.textContent = stats.uncommitted;
        })
        .catch(function(error) {
            console.error("Failed to load Git statistics:", error);
        });
}

loadCommits();
loadStats();


// ---------- Projects ----------

const projectSelector = document.getElementById("project-selector");
const projectsList = document.getElementById("projects-list");

function parseProjectDate(date) {
    const parts = date.split("-");

    return new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2])
    );
}

function getProjectStatus(project) {
    const startDate = parseProjectDate(project.start_date);
    const endDate = parseProjectDate(project.deadline);
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    if (today > endDate)
        return "black";

    const totalDuration = endDate - startDate;
    const elapsedTime = today - startDate;

    if (totalDuration <= 0)
        return "blinking";

    const progress = elapsedTime / totalDuration;

    if (progress < 0.5)
        return "green";

    if (progress < 0.75)
        return "orange";

    if (progress < 0.875)
        return "red";

    return "blinking";
}

function getDaysRemaining(deadline) {
    const endDate = parseProjectDate(deadline);
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const difference = endDate - today;

    return Math.ceil(difference / (1000 * 60 * 60 * 24));
}

function displayUpcomingDeadlines(projects) {
    const deadlineList = document.querySelector(".deadline-list");

    deadlineList.innerHTML =
        "<p class='muted'>Upcoming deadlines</p>";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = projects
        .filter(function(project) {
            return getDaysRemaining(project.deadline) >= 0;
        })
        .sort(function(a, b) {
            return parseProjectDate(a.deadline) -
                parseProjectDate(b.deadline);
        });

    if (upcoming.length === 0) {
        const empty = document.createElement("p");

        empty.classList.add("empty-state");
        empty.textContent = "No upcoming deadlines.";

        deadlineList.appendChild(empty);
        return;
    }

    upcoming.forEach(function(project) {
        const item = document.createElement("div");
        const info = document.createElement("div");
        const name = document.createElement("h3");
        const date = document.createElement("p");
        const remaining = document.createElement("span");

        const indicator = document.createElement("span");
        const status = document.createElement("div");

        indicator.classList.add("deadline-indicator");
        indicator.classList.add(
            "status-" + getProjectStatus(project)
        );

        status.classList.add("deadline-status");

        item.classList.add("deadline-item");
        info.classList.add("deadline-info");
        remaining.classList.add("deadline-remaining");

        const days = getDaysRemaining(project.deadline);

        name.textContent = project.name.toUpperCase();
        date.textContent = project.deadline.split("-").reverse().join("/");

        if (days === 0) {
            remaining.textContent = "Today";
            remaining.classList.add("urgent");
        } else {
            remaining.textContent = "D-" + days;

            if (days <= 3)
                remaining.classList.add("urgent");
        }

        info.appendChild(name);
        info.appendChild(date);

        status.appendChild(remaining);
        status.appendChild(indicator);

        item.appendChild(info);
        item.appendChild(status);

        deadlineList.appendChild(item);
    });
}

function deleteProject(projectId) {
    if (!confirm("Are you sure you want to delete this project?"))
        return;

    fetch("/api/projects/delete", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            project_id: projectId
        })
    })
    .then(function(response) {
        if (!response.ok)
            throw new Error("Failed to delete project");

        return response.json();
    })
    .then(function(data) {
        if (data.success)
            location.reload();
    })
    .catch(function(error) {
        console.error("Delete project error:", error);
        alert("Failed to delete project.");
    });
}

function displayProjects(projects) {
    projectsList.innerHTML = "";

    if (projects.length === 0) {
        projectsList.innerHTML =
            "<p class='empty-state'>No projects available.</p>";
        return;
    }

    projects.forEach(function(project) {
        const projectElement = document.createElement("div");
        const projectInfo = document.createElement("div");
        const nameElement = document.createElement("h3");
        const datesElement = document.createElement("div");
        const startElement = document.createElement("p");
        const deadlineElement = document.createElement("p");
        const remainingElement = document.createElement("p");
        const indicator = document.createElement("span");
        const actionsElement = document.createElement("div");
        const deleteButton = document.createElement("button");
        const editButton = document.createElement("button");

        projectElement.classList.add("project-item");
        projectInfo.classList.add("project-info");
        datesElement.classList.add("project-dates");
        indicator.classList.add("deadline-indicator");
        actionsElement.classList.add("project-actions");
        deleteButton.classList.add("delete-project");
        editButton.classList.add("edit-project");

        nameElement.textContent = project.name.toUpperCase();

        startElement.textContent =
            "Start date: " + project.start_date;

        deadlineElement.textContent =
            "Deadline: " + project.deadline;

        const remaining = getDaysRemaining(project.deadline);

        if (remaining < 0) {
            remainingElement.textContent =
                "Days remaining: Deadline exceeded";
        } else {
            remainingElement.textContent =
                "Days remaining: " + remaining;
        }

        indicator.classList.add(
            "status-" + getProjectStatus(project)
        );

        deleteButton.textContent = "Delete";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function(event) {
            event.stopPropagation();
            openEditProject(project);
        });

        deleteButton.addEventListener("click", function(event) {
            event.stopPropagation();
            deleteProject(project.id);
        });

        datesElement.appendChild(startElement);
        datesElement.appendChild(deadlineElement);
        datesElement.appendChild(remainingElement);

        projectInfo.appendChild(nameElement);
        projectInfo.appendChild(datesElement);

        actionsElement.appendChild(indicator);
        actionsElement.appendChild(editButton);
        actionsElement.appendChild(deleteButton);

        projectElement.appendChild(projectInfo);
        projectElement.appendChild(actionsElement);

        projectsList.appendChild(projectElement);
    });
}

fetch("/api/projects")
    .then(function(response) {
        return response.json();
    })
    .then(function(data) {
        data.projects.forEach(function(project) {
            const option = document.createElement("option");

            option.value = project.id;
            option.textContent = project.name.toUpperCase();

            projectSelector.appendChild(option);
        });

        projectSelector.value = data.selected_project || "";

        displayProjects(data.projects);
        displayUpcomingDeadlines(data.projects);
    })
    .catch(function(error) {
        console.error("Failed to load projects:", error);
    });

projectSelector.addEventListener("change", function() {
    fetch("/api/projects/select", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            project_id: projectSelector.value
        })
    })
    .then(function(response) {
        if (!response.ok)
            throw new Error("Failed to select project");

        return response.json();
    })
    .then(function(data) {
        if (data.success)
            location.reload();
    })
    .catch(function(error) {
        console.error("Failed to select project:", error);
    });
});


// ---------- Navigation ----------

const dashboardTab = document.getElementById("dashboard-tab");
const projectsTab = document.getElementById("projects-tab");
const settingsTab = document.getElementById("settings-tab");

const dashboardPage = document.getElementById("dashboard-page");
const projectsPage = document.getElementById("projects-page");
const settingsPage = document.getElementById("settings-page");

function showPage(page) {
    dashboardPage.classList.add("hidden");
    projectsPage.classList.add("hidden");
    settingsPage.classList.add("hidden");

    dashboardTab.classList.remove("active");
    projectsTab.classList.remove("active");
    settingsTab.classList.remove("active");

    page.classList.remove("hidden");

    if (page === dashboardPage)
        dashboardTab.classList.add("active");

    if (page === projectsPage)
        projectsTab.classList.add("active");

    if (page === settingsPage) {
        settingsTab.classList.add("active");
        loadCommitSettings();
    }
}

dashboardTab.addEventListener("click", function() {
    showPage(dashboardPage);
});

projectsTab.addEventListener("click", function() {
    showPage(projectsPage);
});

settingsTab.addEventListener("click", function() {
    showPage(settingsPage);
});


// ---------- Add Project ----------

const addProjectButton = document.getElementById("add-project-button");
const cancelProjectButton = document.getElementById("cancel-project");

const projectFormContainer = document.getElementById(
    "project-form-container"
);

addProjectButton.addEventListener("click", function() {
    projectFormContainer.classList.remove("hidden");
});

cancelProjectButton.addEventListener("click", function() {
    projectFormContainer.classList.add("hidden");
});


// ---------- Edit Project ----------

const editProjectContainer = document.getElementById(
    "edit-project-container"
);

const editProjectForm = document.getElementById("edit-project-form");

const cancelEditProjectButton = document.getElementById(
    "cancel-edit-project"
);

function openEditProject(project) {
    document.getElementById("edit-project-id").value = project.id;
    document.getElementById("edit-project-name").value = project.name;
    document.getElementById("edit-project-path").value = project.path;
    document.getElementById("edit-project-start").value =
        project.start_date;
    document.getElementById("edit-project-deadline").value =
        project.deadline;

    projectFormContainer.classList.add("hidden");
    editProjectContainer.classList.remove("hidden");
}

cancelEditProjectButton.addEventListener("click", function() {
    editProjectContainer.classList.add("hidden");
    editProjectForm.reset();
});

editProjectForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const project = {
        project_id: document.getElementById("edit-project-id").value,
        name: document.getElementById("edit-project-name").value.trim(),
        path: document.getElementById("edit-project-path").value.trim(),
        start_date: document.getElementById("edit-project-start").value,
        deadline: document.getElementById(
            "edit-project-deadline"
        ).value
    };

    fetch("/api/projects/update", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(project)
    })
    .then(function(response) {
        return response.json().then(function(data) {
            if (!response.ok || !data.success)
                throw new Error(data.error || "Failed to update project.");
            return data;
        });
    })
    .then(function() {
        location.reload();
    })
    .catch(function(error) {
        console.error("Update project error:", error);
        alert(error.message);
    });
});


// ---------- Add Project Form ----------

const projectForm = document.getElementById("project-form");

projectForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const project = {
        name: document.getElementById("project-name").value,
        path: document.getElementById("project-path").value,
        start_date: document.getElementById("project-start").value,
        deadline: document.getElementById("project-deadline").value
    };

    fetch("/api/projects/add", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(project)
    })
    .then(function(response) {
        return response.json();
    })
    .then(function(data) {
        if (data.success) {
            location.reload();
            return;
        }

        alert("Failed to add project. Check the information.");
    })
    .catch(function() {
        alert("An error occurred while adding the project.");
    });
});


// ---------- Commit Settings ----------

const commitSettingsForm = document.getElementById(
    "commit-settings-form"
);

const commitConvention = document.getElementById(
    "commit-convention"
);

const commitIdentifier = document.getElementById(
    "commit-identifier"
);

const defaultBranch = document.getElementById("default-branch");

const commitTypesList = document.getElementById(
    "commit-types-list"
);

const newCommitType = document.getElementById("new-commit-type");

const addCommitTypeButton = document.getElementById(
    "add-commit-type"
);

let commitTypes = [];

function displayCommitTypes() {
    commitTypesList.innerHTML = "";

    commitTypes.forEach(function(type, index) {
        const typeElement = document.createElement("div");
        const nameElement = document.createElement("span");
        const deleteButton = document.createElement("button");

        typeElement.classList.add("commit-type-item");
        deleteButton.classList.add("delete-project");

        nameElement.textContent = type;
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            commitTypes.splice(index, 1);
            displayCommitTypes();
        });

        typeElement.appendChild(nameElement);
        typeElement.appendChild(deleteButton);

        commitTypesList.appendChild(typeElement);
    });
}

function loadCommitSettings() {
    fetch("/api/commit-settings")
        .then(function(response) {
            if (!response.ok)
                throw new Error("Failed to load commit settings");

            return response.json();
        })
        .then(function(settings) {
            commitConvention.value = settings.convention || "epitech";
            commitIdentifier.value = settings.identifier || "";

            commitTypes = settings.types || [];

            displayCommitTypes();
            loadBranches(settings.default_branch);
        })
        .catch(function(error) {
            console.error("Failed to load commit settings:", error);
        });
}

function loadBranches(selectedBranch) {
    fetch("/api/branches")
        .then(function(response) {
            if (!response.ok)
                throw new Error("Failed to load branches");

            return response.json();
        })
        .then(function(branches) {
            defaultBranch.innerHTML = "";

            if (branches.length === 0) {
                const option = document.createElement("option");

                option.value = "";
                option.textContent = "No branches available";

                defaultBranch.appendChild(option);
                return;
            }

            branches.forEach(function(branch) {
                const option = document.createElement("option");

                option.value = branch;
                option.textContent = branch;

                defaultBranch.appendChild(option);
            });

            if (branches.includes(selectedBranch)) {
                defaultBranch.value = selectedBranch;
            } else {
                defaultBranch.value = branches[0];
            }
        })
        .catch(function(error) {
            console.error("Failed to load branches:", error);
        });
}

addCommitTypeButton.addEventListener("click", function() {
    const type = newCommitType.value.trim();

    if (!type)
        return;

    if (commitTypes.includes(type)) {
        alert("This commit type already exists.");
        return;
    }

    commitTypes.push(type);
    newCommitType.value = "";

    displayCommitTypes();
});

commitSettingsForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const settings = {
        convention: commitConvention.value,
        identifier: commitIdentifier.value.trim(),
        default_branch: defaultBranch.value,
        types: commitTypes
    };

    fetch("/api/commit-settings", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(settings)
    })
    .then(function(response) {
        if (!response.ok)
            throw new Error("Failed to save settings");

        return response.json();
    })
    .then(function(data) {
        if (data.success)
            alert("Commit settings saved successfully.");
    })
    .catch(function(error) {
        console.error("Save settings error:", error);
        alert("Failed to save commit settings.");
    });
});


// ---------- Focus Timer ----------

const focusTime = document.getElementById("focus-time");
const focusStart = document.getElementById("focus-start");
const focusPause = document.getElementById("focus-pause");
const focusReset = document.getElementById("focus-reset");

const FOCUS_STORAGE = "devdeck-focus-time";

let elapsedTime = 0;
let startTime = null;

function getTodayKey() {
    const today = new Date();

    return today.getFullYear() + "-" +
        (today.getMonth() + 1) + "-" +
        today.getDate();
}

function saveFocusTime() {
    const data = {
        date: getTodayKey(),
        elapsed: elapsedTime,
        startTime: startTime
    };

    localStorage.setItem(
        FOCUS_STORAGE,
        JSON.stringify(data)
    );
}

function loadFocusTime() {
    const saved = localStorage.getItem(FOCUS_STORAGE);

    if (!saved)
        return;

    try {
        const data = JSON.parse(saved);

        if (data.date !== getTodayKey())
            return;

        elapsedTime = data.elapsed || 0;
        startTime = data.startTime || null;
    } catch (error) {
        console.error("Failed to load focus time:", error);
    }
}

function getElapsedTime() {
    if (startTime === null)
        return elapsedTime;

    return elapsedTime + Math.floor(
        (Date.now() - startTime) / 1000
    );
}

function displayFocusTime() {
    const totalSeconds = getElapsedTime();

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    focusTime.textContent =
        String(hours).padStart(2, "0") + ":" +
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");

    focusStart.disabled = startTime !== null;
    focusPause.disabled = startTime === null;
}

focusStart.addEventListener("click", function() {
    if (startTime !== null)
        return;

    startTime = Date.now();

    saveFocusTime();
    displayFocusTime();
});

focusPause.addEventListener("click", function() {
    if (startTime === null)
        return;

    elapsedTime = getElapsedTime();
    startTime = null;

    saveFocusTime();
    displayFocusTime();
});

focusReset.addEventListener("click", function() {
    if (!confirm("Reset today's focus time?"))
        return;

    elapsedTime = 0;
    startTime = null;

    saveFocusTime();
    displayFocusTime();
});

loadFocusTime();
displayFocusTime();

setInterval(function() {
    if (getTodayKey() !== JSON.parse(
        localStorage.getItem(FOCUS_STORAGE) || "{}"
    ).date) {
        elapsedTime = 0;
        startTime = null;
        saveFocusTime();
    }

    displayFocusTime();
}, 1000);


// ---------- Commit & Push Modal ----------

const commitPushButton = document.getElementById(
    "commit-push-button"
);

const commitModal = document.getElementById("commit-modal");

const closeCommitModal = document.getElementById(
    "close-commit-modal"
);

const commitBranch = document.getElementById("commit-branch");
const commitType = document.getElementById("commit-type");

const commitDescription = document.getElementById(
    "commit-description"
);

const commitMessagePreview = document.getElementById(
    "commit-message-preview"
);

function openCommitModal() {
    fetch("/api/commit-settings")
        .then(function(response) {
            if (!response.ok)
                throw new Error("Failed to load settings");

            return response.json();
        })
        .then(function(settings) {
            commitIdentifier.value = settings.identifier || "";
            commitDescription.value = "";

            commitType.innerHTML = "";
            commitBranch.innerHTML = "";

            settings.types.forEach(function(type) {
                const option = document.createElement("option");

                option.value = type;
                option.textContent = type;

                commitType.appendChild(option);
            });

            return fetch("/api/branches")
                .then(function(response) {
                    if (!response.ok)
                        throw new Error("Failed to load branches");

                    return response.json();
                })
                .then(function(branches) {
                    branches.forEach(function(branch) {
                        const option = document.createElement("option");

                        option.value = branch;
                        option.textContent = branch;

                        commitBranch.appendChild(option);
                    });

                    if (branches.includes(settings.default_branch)) {
                        commitBranch.value = settings.default_branch;
                    }

                    commitModal.classList.remove("hidden");

                    updateCommitPreview();
                });
        })
        .catch(function(error) {
            console.error("Commit modal error:", error);
            alert("Failed to load commit settings.");
        });
}

function hideCommitModal() {
    commitModal.classList.add("hidden");
}

function updateCommitPreview() {
    const identifier = commitIdentifier.value.trim();
    const branch = commitBranch.value;
    const type = commitType.value;
    const description = commitDescription.value.trim();

    const message = "[" + identifier + "][" + branch + "] "
        + type + ": " + description;

    commitMessagePreview.textContent = message;
}

commitPushButton.addEventListener("click", openCommitModal);

closeCommitModal.addEventListener("click", hideCommitModal);

commitBranch.addEventListener("change", updateCommitPreview);
commitType.addEventListener("change", updateCommitPreview);
commitDescription.addEventListener("input", updateCommitPreview);

commitModal.addEventListener("click", function(event) {
    if (event.target === commitModal)
        hideCommitModal();
});

const commitForm = document.getElementById("commit-form");

commitForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const submitButton = commitForm.querySelector(
        'button[type="submit"]'
    );

    const originalText = submitButton.textContent;

    submitButton.disabled = true;
    submitButton.textContent = "Committing...";

    fetch("/api/commit-push", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            branch: commitBranch.value,
            type: commitType.value,
            description: commitDescription.value.trim()
        })
    })
    .then(function(response) {
        return response.json().then(function(data) {
            if (!response.ok || !data.success)
                throw new Error(data.error || "Commit and push failed.");

            return data;
        });
    })
    .then(function(data) {
        alert(data.message || "Commit and push successful.");

        hideCommitModal();
        commitDescription.value = "";

        loadCommits();
        loadStats();
    })
    .catch(function(error) {
        console.error("Commit and push error:", error);
        alert(error.message);
    })
    .finally(function() {
        submitButton.disabled = false;
        submitButton.textContent = originalText;
    });
});

// ---------- Make Actions ----------

const makeReButton = document.getElementById("make-re-button");
const makeFcleanButton = document.getElementById("make-fclean-button");

const actionResult = document.getElementById("action-result");
const actionOutput = document.getElementById("action-output");

const warningCount = document.getElementById("warning-count");
const errorCount = document.getElementById("error-count");

function runMakeCommand(action) {
    const confirmed = confirm(
        "Are you sure you want to run make " + action + "?"
    );

    if (!confirmed)
        return;

    makeReButton.disabled = true;
    makeFcleanButton.disabled = true;

    actionResult.classList.remove("hidden");
    actionOutput.textContent = "";
    warningCount.textContent = "0";
    errorCount.textContent = "0";

    fetch("/api/actions/make", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            action: action
        })
    })
    .then(function(response) {
        return response.json().then(function(data) {
            if (!response.ok)
                throw new Error(data.error || "Command failed.");

            return data;
        });
    })
    .then(function(data) {
        const output = data.output || "";
        const lines = output.split("\n");

        const relevantLines = lines.filter(function(line) {
            return /\bwarning:|\berror:|undefined reference|multiple definition|collect2:|make: \*\*\*/i.test(line);
        });

        const warnings = output.match(/\bwarning:/gi) || [];

        const errors = output.match(
            /\berror:|undefined reference|multiple definition|collect2:/gi
        ) || [];

        warningCount.textContent = warnings.length;
        errorCount.textContent = errors.length;

        if (relevantLines.length === 0) {
            if (action === "re") {
                actionOutput.textContent = "✓ Compilation successful!";
            } else {
                actionOutput.textContent = "✓ Cleanup successful!";
            }
        } else {
            actionOutput.textContent = relevantLines.join("\n");
        }
    })
    .catch(function(error) {
        actionOutput.textContent = error.message;
        errorCount.textContent = "1";
    })
    .finally(function() {
        makeReButton.disabled = false;
        makeFcleanButton.disabled = false;
    });
}

makeReButton.addEventListener("click", function() {
    runMakeCommand("re");
});

makeFcleanButton.addEventListener("click", function() {
    runMakeCommand("fclean");
});

function loadWeeklyActivity() {
    const chart = document.getElementById("weekly-chart");
    const legend = document.getElementById("weekly-legend");

    fetch("/api/weekly-activity")
        .then(response => response.json())
        .then(data => {
            chart.innerHTML = "";
            legend.innerHTML = "";

            const days = data.days;
            const projectNames = new Set();

            Object.values(days).forEach(day => {
                Object.keys(day).forEach(name => {
                    projectNames.add(name);
                });
            });

            const projects = Array.from(projectNames).sort();

            const colors = [
                "#6f7cff",
                "#b07cff",
                "#ffc36b",
                "#54d6a0",
                "#ff7c9c",
                "#48bde8",
                "#e879f9"
            ];

            const projectColors = {};

            projects.forEach((name, index) => {
                projectColors[name] = colors[index % colors.length];
            });

            const totals = Object.values(days).map(day =>
                Object.values(day).reduce((sum, count) => sum + count, 0)
            );

            const max = Math.max(...totals, 1);

            Object.entries(days).forEach(([date, day]) => {
                const total = Object.values(day).reduce(
                    (sum, count) => sum + count, 0
                );

                const dayElement = document.createElement("div");
                dayElement.className = "day";

                const stack = document.createElement("div");
                stack.className = "bar-stack";

                projects.forEach(name => {
                    const count = day[name] || 0;

                    if (count === 0) {
                        return;
                    }

                    const segment = document.createElement("div");
                    segment.className = "bar-segment";
                    segment.style.height = `${count / max * 140}px`;
                    segment.style.backgroundColor = projectColors[name];

                    segment.dataset.tooltip =
                        `${name.toUpperCase()} : ${count} commit(s)`;

                    stack.appendChild(segment);
                });

                const label = document.createElement("span");
                label.textContent = new Date(
                    date + "T12:00:00"
                ).toLocaleDateString("en-GB", {
                    weekday: "short"
                });

                dayElement.appendChild(stack);
                dayElement.appendChild(label);
                chart.appendChild(dayElement);
            });

            projects.forEach(name => {
                const item = document.createElement("div");
                item.className = "legend-item";

                const dot = document.createElement("span");
                dot.className = "legend-dot";
                dot.style.backgroundColor = projectColors[name];

                const label = document.createElement("span");
                label.textContent = name.toUpperCase();

                item.appendChild(dot);
                item.appendChild(label);
                legend.appendChild(item);
            });

            if (projects.length === 0) {
                chart.innerHTML = '<p class="muted">No commits this week.</p>';
            }
        })
        .catch(error => {
            console.error("Weekly activity error:", error);
            chart.innerHTML =
                '<p class="muted">Unable to load weekly activity.</p>';
        });
}

loadWeeklyActivity();

// ---------- Project Commit Graph ----------

function loadProjectGraph() {
    const donut = document.getElementById("project-donut");
    const totalElement = document.getElementById("project-total");
    const legend = document.getElementById("project-legend");
    const emptyMessage = document.getElementById("project-graph-empty");
    const tooltip = document.getElementById("donut-tooltip");

    if (!donut || !totalElement || !legend || !emptyMessage || !tooltip)
        return;

    fetch("/api/project-stats")
        .then(function(response) {
            if (!response.ok)
                throw new Error("Failed to load project statistics");

            return response.json();
        })
        .then(function(data) {
            const projects = (data.projects || []).filter(function(project) {
                return Number(project.commits) > 0;
            });

            legend.innerHTML = "";
            totalElement.textContent = "0";
            tooltip.style.display = "none";

            const total = projects.reduce(function(sum, project) {
                return sum + Number(project.commits);
            }, 0);

            totalElement.textContent = total;

            if (projects.length === 0) {
                donut.style.background = "var(--edge)";
                emptyMessage.textContent = "No commits available.";
                emptyMessage.style.display = "block";
                donut.onmousemove = null;
                donut.onmouseleave = null;
                return;
            }

            emptyMessage.style.display = "none";

            const colors = [
                "#6f7cff",
                "#b07cff",
                "#ffc36b",
                "#54d6a0",
                "#ff7c9c",
                "#48bde8",
                "#e879f9"
            ];

            const projectColors = {};
            let current = 0;
            const gradients = [];

            projects.forEach(function(project, index) {
                const commits = Number(project.commits);
                const percentage = commits / total * 100;
                const end = current + percentage;
                const color = colors[index % colors.length];

                projectColors[project.name] = color;
                gradients.push(color + " " + current + "% " + end + "%");
                current = end;

                const item = document.createElement("div");
                const dot = document.createElement("span");
                const label = document.createElement("span");

                item.className = "project-legend-item";
                dot.className = "legend-dot";
                dot.style.backgroundColor = color;

                label.textContent = project.name.toUpperCase()
                    + " (" + commits + ")";

                item.appendChild(dot);
                item.appendChild(label);
                legend.appendChild(item);
            });

            donut.style.background =
                "conic-gradient(" + gradients.join(", ") + ")";

            donut.onmousemove = function(event) {
                const rect = donut.getBoundingClientRect();
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const x = event.clientX - rect.left;
                const y = event.clientY - rect.top;
                const dx = x - centerX;
                const dy = y - centerY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const radius = Math.min(rect.width, rect.height) / 2;

                if (distance < radius * 0.45 || distance > radius) {
                    tooltip.style.display = "none";
                    return;
                }

                let angle = Math.atan2(dx, -dy) * 180 / Math.PI;

                if (angle < 0)
                    angle += 360;

                let currentAngle = 0;
                let selectedProject = null;

                projects.forEach(function(project) {
                    const part = Number(project.commits) / total * 360;
                    const endAngle = currentAngle + part;

                    if (angle >= currentAngle && angle < endAngle)
                        selectedProject = project;

                    currentAngle = endAngle;
                });

                if (!selectedProject) {
                    tooltip.style.display = "none";
                    return;
                }

                tooltip.textContent = selectedProject.name.toUpperCase()
                    + " : " + selectedProject.commits + " commits";

                tooltip.style.display = "block";
                tooltip.style.left = event.clientX + 12 + "px";
                tooltip.style.top = event.clientY + 12 + "px";
            };

            donut.onmouseleave = function() {
                tooltip.style.display = "none";
            };
        })
        .catch(function(error) {
            console.error("Project graph error:", error);
            emptyMessage.textContent = "Unable to load project data.";
            emptyMessage.style.display = "block";
        });
}

loadProjectGraph();