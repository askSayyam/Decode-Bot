# DecodeBot 🤖

A premium, ChatGPT-style web interface for an AI chatbot with memory, built with **Flask** and powered by the **Google Gemini API**.

## Demo Video 



https://github.com/user-attachments/assets/1cce98ef-3925-455f-b4cb-fb02db1ac264



## Features

- Full Flask backend wired to your existing Gemini chat logic (conversation history kept in memory)
- Premium dark UI with animated background (floating particles, glowing blobs, subtle grid mesh)
- Glassmorphism chat panel with orange glow accents
- Real-time chat over `fetch()` — no page reloads
- "DecodeBot is thinking..." animated typing indicator
- Collapsible sidebar with project info, model name, memory status, and a live message counter
- Clear Chat button that resets both the frontend and backend memory
- Fully responsive: desktop, tablet, and mobile
- Enter to send, Shift+Enter for a new line

## Project Structure

```
project/
│
├── app.py
├── requirements.txt
├── .env
│
├── templates/
│     └── index.html
│
├── static/
│     ├── css/
│     │      style.css
│     ├── js/
│     │      script.js
│     └── images/
│
└── README.md
```

## Setup

1. **Install dependencies**

   ```bash
   pip install -r requirements.txt
   ```

2. **Add your Gemini API key**

   Open `.env` and set:

   ```
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Run the app**

   ```bash
   python app.py
   ```

4. Open your browser at **http://127.0.0.1:5000**

## API Routes

| Method | Route     | Body                          | Response                          |
|--------|-----------|--------------------------------|------------------------------------|
| GET    | `/`       | —                               | Renders the chat UI                |
| POST   | `/chat`   | `{ "message": "Hello" }`       | `{ "response": "Hi!" }`             |
| POST   | `/clear`  | —                               | `{ "success": true, "message": "..." }` |

## Notes

- Conversation history is stored **in memory** and resets whenever the Flask server restarts.
- The model used is `gemini-2.5-flash`, capped at the last 20 messages to keep prompts lean.
- No Bootstrap, no Tailwind — pure HTML, CSS, and vanilla JavaScript throughout.
