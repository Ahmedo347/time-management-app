# Time Management App

A full-stack time management application featuring task scheduling, Pomodoro timer, and learning modules.

## Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite (build tool)
- React Router DOM (routing)
- Zustand (state management)
- Tailwind CSS + shadcn/ui (UI components)
- Recharts (charts)
- React Hook Form + Zod (forms)

**Backend:**
- Django 5.2
- Django REST Framework
- Django REST Framework SimpleJWT (authentication)
- SQLite (database)

## Features
- User authentication (login/register)
- Dashboard with task list and calendar views
- Schedule wizard with SMART goals, Eisenhower matrix, and scheduling
- Pomodoro timer with customizable sessions
- Learning lessons page

## How to Run

### Prerequisites
- Python 3.11+
- Node.js 18+
- pnpm

### Backend
```bash
cd backend
python -m venv venv
# Activate virtual environment (Windows)
venv\Scripts\activate
# (Mac/Linux): source venv/bin/activate
pip install -r requirements.txt
python manage.py runserver
Frontend
cd frontend
pnpm install
pnpm run dev
Open http://localhost:5173 for frontend, http://localhost:8000 for backend.
```

Screenshots

![alt text](assets/login.png)

![alt text](assets/home-page.png)

![alt text](assets/create-schedule1.png)

![alt text](assets/create-schedule2.png)

![alt text](assets/create-schedule3.gif)

![alt text](assets/create-schedule4.png)

![alt text](assets/home-page2.png)

![alt text](assets/pomodoro-timer.png)

![alt text](assets/lessons.png)
