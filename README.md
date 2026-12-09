# AURA AI

> Your intelligent space for conversations.

A premium, full-stack AI chatbot powered by the **Groq API**, with real-time token streaming, persistent multi-chat history, Markdown + syntax-highlighted code rendering, and a polished dark-first interface.

## Features

| Area | What you get |
| --- | --- |
| **AI chat** | Real Groq completions via a secure Express backend (the API key never reaches the browser) |
| **Streaming** | True token-by-token Server-Sent Events, with a Stop button that cancels the upstream Groq request |
| **Context** | Recent turns are sent with every request, so follow-up questions work |
| **Conversations** | Create, rename, delete, search (Ctrl/Cmd + K), auto-titles, grouped by date, persisted in `localStorage` |
| **Messages** | Copy, regenerate, edit & resend, retry on failure, timestamps |
| **Rendering** | Headings, lists, tables, blockquotes, inline code, and code blocks with language label + copy button |
| **Settings** | Theme (dark / light / system), animation toggle, model picker (live from Groq), temperature, max tokens |
| **Export** | Download any chat as `.md` or `.txt` |
| **Polish** | Collapsible sidebar with tooltips, mobile drawer, toasts, offline/backend-down banners, reduced-motion support |

**Keyboard shortcuts:** `Ctrl/Cmd + K` search · `Alt + N` new chat · `Ctrl/Cmd + ,` settings · `Enter` send · `Shift + Enter` new line · `Esc` close dialogs

## Tech stack

- **Frontend:** React 19, Vite, Tailwind CSS 3, Framer Motion, Lucide React, react-markdown + remark-gfm, react-syntax-highlighter
- **Backend:** Node.js, Express 4, `groq-sdk`, dotenv, cors, express-rate-limit
- **Storage:** Browser `localStorage` (chats and preferences)

## Quick start

Requires **Node.js 18.11+**.

```bash
npm install
```

### 1. Get a Groq API key

1. Sign in at <https://console.groq.com>.
2. Open **API Keys** → <https://console.groq.com/keys> → **Create API Key**.
3. Copy the key (it is only shown once).

### 2. Configure the environment

A `.env` file with placeholders is already included. Open it and replace the placeholder:

```env
GROQ_API_KEY=your_groq_api_key_here   # ← paste your key
GROQ_MODEL=llama-3.3-70b-versatile    # verify at https://console.groq.com/docs/models
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

> If you ever lose `.env`, copy `.env.example` to `.env`. **Never commit `.env`**; it is already in `.gitignore`.

Model names change over time. If you see a "model not found" error, pick a current model from Groq's docs and set `GROQ_MODEL`, or choose one in **Settings → AI** (the list comes straight from your Groq account).

### 3. Run it

```bash
npm run dev
```

This starts the backend (<http://localhost:5000>) and the frontend (<http://localhost:5173>) together. Open the frontend URL.

Run them separately if you prefer: `npm run dev:server` and `npm run dev:client`.

### Production

```bash
npm run build
npm start        # Express serves the API and the built frontend on PORT
```

## API

| Endpoint | Description |
| --- | --- |
| `GET /api/health` | Status, whether a key is configured, default model |
| `GET /api/models` | Chat models available to your key |
| `POST /api/chat` | Single JSON response |
| `POST /api/chat/stream` | Server-Sent Events: `{token}` … `{done}` or `{error}` |

Request body for both chat endpoints:

```json
{ "messages": [{ "role": "user", "content": "Hello" }], "model": "optional", "temperature": 0.7, "maxTokens": 2048 }
```

The server validates input, caps context at the 30 most recent messages, rate-limits requests (60/min per IP), restricts CORS to `CLIENT_ORIGIN`, and maps Groq errors to clear messages.

## Project structure

```
server/
  server.js                 Express app, CORS, rate limit, static hosting
  routes/chat.js            /api/chat, /api/chat/stream, /api/models
  services/groqService.js   Groq SDK wrapper (completion, streaming, model list)
  middleware/errorHandler.js
src/
  App.jsx                   Layout, shortcuts, theme, status wiring
  components/               Sidebar, ChatHeader, ChatMessage, MessageComposer,
                            WelcomeScreen, SuggestionCard, CodeBlock, TypingIndicator,
                            SettingsModal, ConfirmDialog, StatusBanner, Toast, AuraLogo
  hooks/                    useChat (state + streaming), useLocalStorage
  services/chatApi.js       Fetch + SSE client
  utils/chatHelpers.js      Titles, grouping, export, clipboard
  config.js                 App info, defaults, developer details
```

## Make it yours

Edit **`src/config.js`** → `DEVELOPER` to put your name and GitHub/LinkedIn links in **Settings → About**.

## Screenshots

_Add screenshots here once you've run it: welcome screen, chat with code block, sidebar, settings._

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Banner: "Groq API key not set" | Put your key in `.env` and **restart** `npm run dev` |
| Banner: "Can't reach the AURA server" | Backend isn't running or `PORT` in `.env` doesn't match |
| "Groq rejected the API key" | Key is wrong or revoked; create a new one |
| "model not found" | Change `GROQ_MODEL` or choose another model in Settings → AI |

## Future improvements

- Server-side or cloud sync of conversations
- File and image attachments (the paperclip is intentionally disabled until this exists)
- Conversation titles summarised by the model
- Auth and per-user history
- Tests and CI

## License

MIT
