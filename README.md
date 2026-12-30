# ◆ DevDeck

**Your development workspace, simplified.**

DevDeck is a local developer dashboard combined with a Stream Deck-inspired interface. It brings your Git repositories, development statistics, project deadlines and common development commands together in one place.

Designed to sit alongside your main development environment, DevDeck helps you keep track of your projects and access frequently used actions without constantly switching between terminals and tools.

![DevDeck](assets/preview.png)

## ✨ Features

### 📊 Dashboard

A central overview of your development activity.

- **Commits today** — Track your daily Git activity.
- **Commits to pull** — See how many remote commits are waiting to be retrieved.
- **Uncommitted changes** — Keep track of modified files.
- **Focus time** — Built-in timer to track your working sessions.
- **Weekly activity** — Visualize your commits over the last seven days, separated by project.
- **Project statistics** — Compare the total number of commits across your repositories.
- **Upcoming deadlines** — Keep an eye on approaching project deadlines.
- **Recent commits** — Quickly review your latest Git activity.

### 📁 Project Management

Manage all your development projects from one interface.

- Add and remove projects.
- Edit project information.
- Switch between repositories.
- Configure project names and local paths.
- Set project start dates and deadlines.
- Visual deadline indicators based on project progress.

### ⚡ Actions

Quick access to common development operations.

- **Commit & Push** — Create a commit and push it to the selected branch.
- **make re** — Recompile your project.
- **make fclean** — Remove generated files using your Makefile.
- View compilation warnings and errors.

### ⚙️ Settings

Customize your Git commit workflow.

- Configure your commit identifier.
- Select your default branch.
- Manage commit types.
- Choose between supported commit conventions.
- Preview your commit messages before pushing.

### 🎨 Interface

- Dark mode.
- Light mode.
- Responsive layout.
- Project-specific colors and visual indicators.

---

## 🛠️ Technologies

DevDeck is built using lightweight technologies:

| Technology | Purpose |
|---|---|
| Python | Backend |
| Flask | Web server and API |
| HTML | Interface structure |
| CSS | Styling and layout |
| JavaScript | Dynamic interactions |
| Git | Repository information and operations |

---

## 🚀 Installation

### Requirements

Before installing DevDeck, make sure you have:

- Python 3
- Git
- Make
- A Linux environment

### 1. Clone the repository

```bash
git clone https://github.com/PontieuxMathys/DevDeck.git
cd DevDeck
```

### 2. Launch DevDeck

Make the launcher executable:

```bash
chmod +x run.sh
```

Start the application:

```bash
./run.sh
```

The launcher automatically:

1. Creates a Python virtual environment if necessary.
2. Activates the virtual environment.
3. Installs the required dependencies.
4. Starts the Flask application.

### 3. Open DevDeck

Open your browser and visit:

```text
http://127.0.0.1:5000
```

DevDeck is now running locally on your machine.

---

## ⚙️ Getting Started

Once DevDeck is running:

1. Open the **Projects** tab.
2. Add one of your local Git repositories.
3. Enter its name and absolute repository path.
4. Configure its start date and deadline.
5. Select the project you want to work on.
6. Open **Settings** to configure your commit preferences.

Your dashboard will automatically display information from your registered repositories.

---

## 📂 Project Structure

```text
DevDeck/
│
├── app.py
├── run.sh
├── requirements.txt
├── projects.json
│
├── assets/
│   └── preview.png
│
├── templates/
│   └── index.html
│
├── static/
│   ├── css/      base, layout, dashboard, projects, forms
│   └── js/       main.js + un module par fonctionnalité
│
├── routes/
└── utils/
```

---

## 🔒 Privacy

DevDeck runs locally on your computer.

Your project information and configuration are stored locally. The application accesses your registered repositories to retrieve Git information and perform the development operations you request.

No external hosting is required to use the application.

---

## 🐛 Feedback & Contributions

DevDeck is an evolving project, and feedback is welcome!

If you encounter a bug, have an idea for a new feature or want to suggest an improvement, feel free to open an issue.

- [Report a bug](https://github.com/PontieuxMathys/DevDeck/issues)
- [Request a feature](https://github.com/PontieuxMathys/DevDeck/issues)
- [View the source code](https://github.com/PontieuxMathys/DevDeck)

Contributions and suggestions are appreciated.

---

## 👨‍💻 Author

**Mathys Pontieux**

GitHub: [@PontieuxMathys](https://github.com/PontieuxMathys)

---