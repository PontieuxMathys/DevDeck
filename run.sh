#!/bin/bash

cd "$(dirname "$0")" || exit 1

if [ ! -d ".venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv .venv
fi

source .venv/bin/activate

echo "Checking dependencies..."
python -m pip install -r requirements.txt

echo "Starting DevDeck..."
python app.py