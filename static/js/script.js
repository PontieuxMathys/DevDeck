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

        projectElement.classList.add("project-item");
        projectInfo.classList.add("project-info");
        datesElement.classList.add("project-dates");
        indicator.classList.add("deadline-indicator");
        actionsElement.classList.add("project-actions");
        deleteButton.classList.add("delete-project");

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

        deleteButton.addEventListener("click", function() {
            deleteProject(project.id);
        });

        datesElement.appendChild(startElement);
        datesElement.appendChild(deadlineElement);
        datesElement.appendChild(remainingElement);

        projectInfo.appendChild(nameElement);
        projectInfo.appendChild(datesElement);

        actionsElement.appendChild(indicator);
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