"""
DecodeBot - Flask Backend
--------------------------------------------
AI Chatbot with in-memory conversation history,
powered by the Google Gemini API.

Routes:
    GET  /        -> Renders the chat UI
    POST /chat    -> Accepts {"message": "..."} and returns {"response": "..."}
    POST /clear   -> Clears the in-memory conversation history
"""

from flask import Flask, render_template, request, jsonify
from google import genai
from dotenv import load_dotenv
import os

# -----------------------------------------
# Load Environment Variables
# -----------------------------------------
load_dotenv()

# -----------------------------------------
# Flask App Setup
# -----------------------------------------
app = Flask(__name__)

# -----------------------------------------
# Create Gemini Client
# -----------------------------------------
client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

MODEL_NAME = "gemini-2.5-flash"

# -----------------------------------------
# Chat Memory (in-memory, resets on server restart)
# -----------------------------------------
history = []
MAX_MESSAGES = 20

# System prompt used to steer the model's behavior
SYSTEM_PROMPT = """
You are DecodeBot, a helpful AI assistant.

Rules:
- Be polite.
- Answer clearly.
- Keep responses concise unless more detail is requested.
- Remember previous messages in this conversation.
"""


def build_prompt():
    """Builds the full prompt string from the system prompt + history."""
    prompt = SYSTEM_PROMPT
    for message in history:
        prompt += f"\n{message['role']}: {message['text']}"
    prompt += "\nmodel:"
    return prompt


# -----------------------------------------
# Routes
# -----------------------------------------

@app.route("/")
def index():
    """Render the main chat interface."""
    return render_template("index.html", model_name=MODEL_NAME)


@app.route("/chat", methods=["POST"])
def chat():
    """
    Accepts a JSON payload: {"message": "Hello"}
    Returns:                {"response": "Hi!"}
    """
    data = request.get_json(silent=True) or {}
    user_input = (data.get("message") or "").strip()

    if not user_input:
        return jsonify({"error": "Message cannot be empty."}), 400

    # Store user message
    history.append({"role": "user", "text": user_input})

    try:
        prompt = build_prompt()

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt
        )

        ai_reply = response.text

        # Save AI response
        history.append({"role": "model", "text": ai_reply})

        # Limit memory size
        if len(history) > MAX_MESSAGES:
            del history[: len(history) - MAX_MESSAGES]

        return jsonify({"response": ai_reply, "count": len(history)})

    except Exception as e:
        # Roll back the user message on failure so history stays consistent
        if history and history[-1]["role"] == "user":
            history.pop()
        return jsonify({"error": f"Something went wrong: {str(e)}"}), 500


@app.route("/clear", methods=["POST"])
def clear():
    """Clears the conversation history."""
    history.clear()
    return jsonify({"success": True, "message": "Conversation cleared."})


if __name__ == "__main__":
    app.run(debug=True)
