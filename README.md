# AgriVision AI

AgriVision AI is a full-stack crop advisory and market intelligence app for farmers. It uses a Vite React frontend, an Express backend, Gemini-powered crop recommendations, a personalized farming assistant, and AI-generated market analytics.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Recharts, Axios, Lucide React
- Backend: Node.js, Express, Google Gemini API
- State: In-memory and frontend component state only

## Setup

1. Install dependencies:

```bash
npm run install:all
```

If this machine still does not have `node` or `npm` on PATH, use the portable runtime that was unpacked for local verification:

```powershell
$nodeDir = "$PWD\.tools\node-v20.11.1-win-x64"
$env:PATH = "$nodeDir;$env:PATH"
& "$nodeDir\npm.cmd" run install:all
```

2. Add your Gemini API key in `server/.env`:

```bash
GEMINI_API_KEY=your_actual_key_here
PORT=3001
```

3. Start the backend:

```bash
npm run dev:server
```

4. In a second terminal, start the frontend:

```bash
npm run dev:client
```

5. Open the Vite URL, usually:

```bash
http://localhost:5173
```

The frontend proxies `/api` requests to `http://localhost:3001`.

## API Routes

- `POST /api/crops/recommend` accepts farm details and returns 4-5 crop recommendations sorted by suitability.
- `POST /api/chat/message` accepts a farmer message, selected crop, farm details, and conversation history.
- `POST /api/market/analyze` accepts crop, location, and season, then returns price analytics and harvest prediction JSON.

Gemini JSON responses are parsed with `JSON.parse()`. Crop and market routes retry once with a stricter raw-JSON instruction if the first parse fails.
