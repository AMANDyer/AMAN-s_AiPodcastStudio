# Aman's AI Podcast Studio

**Self-hosted AI podcast generator** — turn any topic into a natural-sounding episode (script + high-quality audio) in seconds.  
Built by Aman in Jaipur, Rajasthan — 100% privacy-focused, local-first, and free to run.

### Features

- Input any topic (Hindi or English) → get structured script (intro, body, outro) via **Google Gemini**
- High-quality TTS audio using **Microsoft Edge Neural voices** (hi-IN-MadhurNeural / SwaraNeural, en-US-AriaNeural / GuyNeural)
- Emotion control (happy = faster & higher pitch, sad = slower & lower pitch)
- Voice gender selection (male/female)
- Real-time progress, auto-play & status updates via **WebSocket**
- Simple user authentication with API keys
- Monthly character quota & basic usage tracking (Redis)
- Podcasts saved locally in `./podcasts/` folder + direct downloadable link
- Modern, responsive React + Tailwind UI with dark mode toggle, animations, toast notifications & glassmorphism
- Fully Dockerized (app + Redis in containers)

### Tech Stack

- Backend: **FastAPI** + WebSocket
- Frontend: **React** + TypeScript + Tailwind CSS + Framer Motion + Lucide icons
- AI: **Google Gemini** (script generation)
- TTS: **edge-tts** (Microsoft Edge Neural voices)
- Database: **SQLite**
- Caching & quota: **Redis**
- Containerization: **Docker** + docker-compose

### Quick Start (Local)

1. Clone or extract project

2. Backend setup
   ```powershell
   python -m venv venv
   .\venv\Scripts\activate
   pip install fastapi uvicorn sqlalchemy pydantic redis python-dotenv langdetect edge-tts google-generativeai

3. Frontend setup
   cd frontend
   npm install
   npm run build
   cd ..

4. Create .env file in root
   GEMINI_API_KEY=AIzaSyYourGeminiApiKeyHere
   REDIS_URL=redis://127.0.0.1:6379/0
   DATABASE_URL=sqlite:///podcast.db
   RATE_LIMIT=10
   MONTHLY_LIMIT=5000000

5. Docker Setup (Recommended)
   docker-compose up --build
      Open: http://127.0.0.1:8000/