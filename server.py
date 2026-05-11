import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from models import OpenAIAdaptor, ClaudeAdaptor

app = Flask(__name__)
CORS(app)

_model_cache: dict = {}

def get_model(model_name: str):
    """Return a cached adaptor instance for the given model name."""
    if model_name not in _model_cache:
        if model_name == "claude":
            _model_cache[model_name] = ClaudeAdaptor(
                api_key=os.getenv("ANTHROPIC_API_KEY")
            )
        else:
            _model_cache[model_name] = OpenAIAdaptor(
                api_key=os.getenv("OPENAI_API_KEY")
            )
    return _model_cache[model_name]


@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()
    messages = data.get("messages", [])
    model_name = data.get("model", "openai")

    try:
        model = get_model(model_name)
        reply = model.generate(messages)
        return jsonify({"reply": reply})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
