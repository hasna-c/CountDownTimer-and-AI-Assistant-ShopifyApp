
# Countdown Timer + AI Assistant — Shopify App 

A minimal yet fully functional countdown timer application with AI-assisted configuration generation. Built with Python FastAPI, React, and Groq LLM.


##  Features Implemented

### Core Features
-  **Timer Creation** - Fixed (date-based) and Evergreen (session-based) timers
-  **Timer Management** - Create, view, delete timers with real-time status
-  **Data Persistence** - Timers saved to JSON file (MongoDB-ready)
-  **AI Timer Generation** - Groq LLM suggests timer configs based on product intent
-  **Dashboard** - View all timers with status indicators (active/scheduled/expired)
-  **Demo Page** - Product demo showing timer display (identical to dashboard)


---

##  Architecture Overview

### Backend Stack
```
FastAPI 0.110.1       → REST API framework
Uvicorn 0.25.0        → ASGI server
Pydantic 2.12.5       → Data validation
Groq SDK 0.9.0        → LLM integration
Python 3.12           → Runtime
```

### Frontend Stack
```
React 18.2.0          → UI library
React Router 6        → Client-side routing
Tailwind CSS 3.4.1    → Styling
Axios                 → HTTP client
Sonner                → Toast notifications
```

### Data Flow

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                     │
│  Dashboard → Create Timer → Edit → View Demo            │
│            ↓                                              │
│  User fills form with timer config                      │
│            ↓                                              │
│  [Optional] Click "Generate with AI"                    │
└─────────────────────────────────────────────────────────┘
                           ↓ axios
┌─────────────────────────────────────────────────────────┐
│                   BACKEND (FastAPI)                     │
│                                                          │
│  POST /api/timers → Validate → Create → Store → Return │
│  GET /api/timers?shopId=X → Retrieve → Return          │
│  DELETE /api/timers/{id} → Delete → Persist            │
│  POST /api/timers/generate-ai → Groq → Return          │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│              PERSISTENCE (JSON File)                    │
│  timers_data.json ← Auto-saved on create/delete        │
│  └─ Loaded on app startup                              │
└─────────────────────────────────────────────────────────┘
```

---

##  Quick Start

### Prerequisites
- Python 3.12+
- Node.js 16+ & npm
- Groq API key (get free key at https://console.groq.com)

### Setup

1. **Clone & Install**
```bash
git clone https://github.com/hasna-c/CountDownTimer-and-AI-Assistant-ShopifyApp.git
cd CountdownTimer
pip install -r backend/requirements.txt
cd frontend && npm install && cd ..
```

2. **Configure Environment**
```bash
# backend/.env
GROQ_API_KEY="your-key-here"
CORS_ORIGINS="*"
APP_URL="http://localhost:8000"
```

3. **Run the App**
```bash
python3.12 run.py
```
- Backend: http://localhost:8000
- Frontend: http://localhost:3000

---

## API Endpoints

### Timers
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/timers` | Create new timer |
| `GET` | `/api/timers?shopId=X` | List timers for shop |
| `GET` | `/api/timers/{id}` | Get single timer |
| `DELETE` | `/api/timers/{id}` | Delete timer |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/timers/generate-ai` | Generate timer with AI |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |

---

##  Testing

### Run API Tests
```bash
python3.12 test_api.py
```

### Run Unit Tests
```bash
pip install pytest
python -m pytest backend/test_server.py -v
```

**Test Coverage:**
- Timer creation with validation
- Timer retrieval and filtering
- Timer deletion
- AI timer generation
- Error handling and edge cases

---

##  AI Timer Generation

### How It Works
1. Merchant selects product and enters intent (e.g., "Flash sale, 48 hours")
2. Frontend sends to `/api/timers/generate-ai`
3. Backend uses Groq's LLM to suggest:
   - Timer type (Fixed/Evergreen)
   - Duration
   - Urgency copy (headline + subtext)
4. Results pre-filled in form for merchant review/edit
5. Merchant can accept, modify, or discard

### AI Model Used
- **Model:** `llama-3.1-8b-instant`
- **Provider:** Groq
- **Why chosen:** Free tier, fast inference (<500ms), good quality for timer copy
- **Trade-offs:**
  -  Fast & cheap
  -  Not domain-specialized (no actual Shopify product data)
  -  Limited context (no past sales data)

### Improvements with More Time
- Use Groq's larger models for better copy quality
- Add product metadata from Shopify API
- Store merchant preferences to improve suggestions
- A/B test AI suggestions vs manual creation

---

##  Security & Validation

### Input Validation (Pydantic)
```python
- shopId: Non-empty string, max 255 chars
- name: 3-255 chars, stripped of whitespace
- headline: Max 500 chars
- duration: Positive integer, max 1 year
```

### Error Boundaries
- Frontend wrapped with React ErrorBoundary
- Graceful error UI on any component crash
- Backend returns proper HTTP status codes
- All user inputs sanitized before storage

### CORS
- Configured for development: `"*"`
- For production: Specify origins in `.env`

---

## Project Structure

```
CountdownTimer/
├── backend/
│   ├── server.py              # FastAPI app with all routes
│   ├── test_server.py         # 5 unit tests
│   ├── requirements.txt        # Dependencies
│   └── .env                    # Configuration
├── frontend/
│   ├── src/
│   │   ├── App.js             # Main app with error boundary
│   │   ├── app.css            # Global styles
│   │   ├── components/
│   │   │   ├── ErrorBoundary.js
│   │   │   ├── AITimerDialog.js
│   │   │   └── ui/            # UI components
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── TimerCreate.js
│   │   │   ├── TimerEdit.js
│   │   │   └── ProductDemo.js
│   │   └── hooks/
│   │       └── use-toast.js
│   ├── package.json
│   └── .env.local
├── run.py                     # Start both backend & frontend
├── test_api.py               # Integration tests
├── timers_data.json          # Persistent storage
└── README.md                 # This file
```

---



### Run Tests
```bash
# Unit tests (backend logic)
python -m pytest backend/test_server.py -v

# Integration tests (all endpoints)
python3.12 test_api.py
```


##  Resources

- [FastAPI Docs](https://fastapi.tiangolo.com)
- [Groq Console](https://console.groq.com)
- [Shopify Dev Docs](https://shopify.dev/docs)
- [Pydantic Validation](https://docs.pydantic.dev/latest/concepts/validators)
=======
# CountDownTimer-and-AI-Assistant-ShopifyApp
A minimal yet fully functional countdown timer application with AI-assisted configuration generation. Built with Python FastAPI, React, and Groq LLM.
>>>>>>> a5e8eafc70042ec5e59242cdc39551d4be6a16e8
