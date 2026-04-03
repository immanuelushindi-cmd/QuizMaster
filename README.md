# QuizMaster — Competitive Quiz Platform

Neon arcade-style quiz app. Pick a category, race the clock, and climb the global leaderboard.

## Features
- Multiple quiz categories (Science, History, Tech, Sports and more)
- Live countdown timer per question
- 4-option multiple choice with instant correct/wrong feedback
- Score points (harder questions = more points)
- Global leaderboard ranked by total score
- Personal stats: total score, attempts, current streak, best streak
- JWT authentication

## Tech Stack
- **Frontend**: React 18 + TypeScript + Vite + Framer Motion (Orbitron font)
- **Backend**: Django 5 + DRF · **Database**: PostgreSQL · **Deploy**: Docker

## Quick Start
```bash
cp backend/.env.example backend/.env
docker compose up --build
# Frontend: http://localhost:5176   API: http://localhost:8000/api/
```

## Seeding Quiz Data
After first `migrate`, load sample questions:
```bash
docker compose exec backend python manage.py shell -c "
from apps.quiz.models import Category, Question
cat = Category.objects.create(name='General Knowledge', emoji='🧠', color='#F59E0B')
Question.objects.create(category=cat, text='What is the capital of Kenya?',
  option_a='Nairobi', option_b='Mombasa', option_c='Kisumu', option_d='Nakuru',
  correct_option='a', difficulty='easy', points=100)
print('Seed done')
"
```

## API Reference

### Auth
`POST /api/auth/register/` · `POST /api/auth/login/` · `GET/PATCH /api/auth/profile/`

### Quiz
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories/` | All quiz categories |
| GET | `/api/questions/` | Questions (filter by `?category=<id>&difficulty=easy`) |
| POST | `/api/attempts/` | Submit a completed quiz attempt |
| GET | `/api/leaderboard/` | Global top scores |
| GET | `/api/stats/` | My personal stats |

## Deploying (Railway + Netlify)
Backend → Railway · Frontend → Netlify with `VITE_API_URL` env var set.

## Environment Variables
`SECRET_KEY` · `DEBUG` · `DB_*` · `REDIS_URL` · `ALLOWED_HOSTS` · `CORS_ALLOWED_ORIGINS`
