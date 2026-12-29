# DevDeck

**Your development workspace, all in one place.**

DevDeck is a developer dashboard designed to help you manage your projects, track your activity and perform common Git operations from a single interface.

Keep it open next to your code editor to monitor your projects and stay on top of your work.

## Features

### Dashboard

- **Project management** — Add, select and remove projects.
- **Project overview** — Get an overview of your projects and their current status.
- **Weekly activity** — Planned (the chart currently shows placeholder values).
- **Commit history** — View recent commits and daily activity.
- **Git status** — Track uncommitted changes and commits waiting to be pulled.
- **Deadline tracking** — Monitor project deadlines with visual status indicators.

### Git Integration

- **Commit & Push** — Stage changes, generate a commit message and push to your remote repository.
- **Branch selection** — Choose the branch for your commit.
- **Commit conventions** — Configure commit types and identifiers.
- **Commit preview** — Preview your commit message before submitting.

### Customization

- **Dark and light themes** — Choose your preferred appearance.
- **Project settings** — Configure individual project information and deadlines.
- **Commit settings** — Customize your commit conventions.

## Deadline Indicators

DevDeck uses visual indicators to help you track project deadlines.

| Time elapsed | Indicator |
|---|---|
| Under 50% | 🟢 Green |
| 50% – 75% | 🟠 Orange |
| 75% – 87.5% | 🔴 Red |
| 87.5% and above | 🔴 Blinking red |
| Deadline passed | ⚫ Black |

## Tech Stack

- **Backend:** Python, Flask
- **Frontend:** HTML, CSS, JavaScript
- **Version control:** Git

## Installation

### Requirements

- Python 3.10 or newer
- Git

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/PontieuxMathys/DevDeck.git
   cd DevDeck
   ```

2. Create a virtual environment:

   ```bash
   python -m venv .venv
   ```

3. Activate it:

   **Linux / macOS**
   ```bash
   source .venv/bin/activate
   ```

   **Windows**
   ```bash
   .venv\Scripts\activate
   ```

4. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

5. Start DevDeck:

   ```bash
   python app.py
   ```

6. Open the address displayed in your terminal in your browser.

## User Feedback

Found a bug or have an idea for a new feature?

Feel free to submit feedback through GitHub Issues.

[Report a bug or suggest a feature](https://github.com/PontieuxMathys/DevDeck/issues/new/choose)

## Security

DevDeck executes Git and `make` commands on your computer.

By default, it only listens on `127.0.0.1` (your computer). To use it from a tablet on a network you trust (Linux / macOS):

```bash
DEVDECK_HOST=0.0.0.0 python app.py
```

There is no authentication yet: anyone on that network can then control the app.

Your projects are stored in `projects.json`, created on first launch and not meant to be committed.

Only use it on trusted networks. Do not expose the application to the public internet without proper authentication and security measures.

## Roadmap

- [x] Dashboard interface
- [x] Flask backend
- [x] Project management
- [x] Git integration
- [x] Commit & Push
- [x] Project deadlines
- [x] Dark / light mode
- [x] Commit customization
- [ ] Additional development actions
- [ ] Improved security and authentication

## Author

**Mathys Pontieux**

First-year student at Epitech.

---

*DevDeck is an ongoing project. Features and improvements are still being developed.*