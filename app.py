import os

from flask import Flask, render_template

from routes import BLUEPRINTS

app = Flask(__name__)
for blueprint in BLUEPRINTS:
    app.register_blueprint(blueprint)


@app.route("/")
def home():
    return render_template("index.html")


if __name__ == "__main__":
    app.run(host=os.environ.get("DEVDECK_HOST", "127.0.0.1"), port=5000)
