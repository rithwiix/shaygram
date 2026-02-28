# Shaygram — Full-Stack Photo Sharing App

A premium Instagram-style photo sharing application built with a modern, high-performance tech stack.

## 🚀 Teck Stack

- **Frontend:** React 18, Vite, Axios, React Router 6, Custom CSS (Premium Dark Mode)
- **Backend:** Python 3, Django 5, Django REST Framework (DRF)
- **Authentication:** JWT (JSON Web Tokens) with SimpleJWT
- **Database:** SQLite
- **Environment:** Node.js 20+, Python 3.10+

## ✨ Features

- **Full Auth Flow:** Secure signup, login, and automatic token refresh.
- **Dynamic Feed:** Real-time-ish feed showing posts from people you follow.
- **Rich User Profiles:** Avatars, bios, post grids, and follower/following stats.
- **Interactive Posts:** Like/unlike animations, double-tap to like, and threaded comments.
- **Content Discovery:** Explore page with a responsive post grid.
- **Live Search:** Instant user search from the global header.
- **Suggested Users:** Sidebar with follow recommendations based on platform activity.

## 🛠️ Getting Started

### Prerequisites

- Node.js (v20 or higher)
- Python (v3.10 or higher)

### Setup & Run

1. **Backend**
   ```bash
   cd backend
   # Create and activate virtual environment
   python -m venv venv
   source venv/bin/activate
   # Install dependencies
   pip install -r requirements.txt
   # Run migrations
   python manage.py migrate
   # Start server
   python manage.py runserver 8000
   ```

2. **Frontend**
   ```bash
   cd frontend
   # Install dependencies
   npm install
   # Start dev server
   npm run dev
   ```

Open **http://localhost:5173** to start sharing!

## 📸 Preview

*Check out the [walkthrough artifact](walkthrough.md) for more details and screenshots.*

---
© 2026 Shaygram
