# DeltaXcel

**Live demo:** [deltaxcel.ankushderle.com](https://deltaxcel.ankushderle.com) (sample data, sign in with any email and password)

An online learning platform frontend for AI and data science courses, with separate student, teacher and admin areas and a live code classroom.

## Features

- **Student, teacher and admin dashboards**, each with its own login
- **Course catalogue** with course detail pages, registration and password reset
- **Live classroom** where students follow a teacher's session by code
- **Live notebook sync**: a Python script watches a Jupyter notebook and sends each saved change to the classroom

## Tech stack

React 19, TypeScript, Vite, React Router, Tailwind CSS, Python (notebook sync)

## Run locally

```bash
npm install
npm run dev
```

Notebook sync:

```bash
pip install requests
export DELTAXCEL_LIVE_SECRET=your-secret
export DELTAXCEL_API_URL=http://localhost/backend/live_session.php
python live-code-sync/stream_notebook.py
```

Set `TARGET_FILE` and `SESSION_CODE` at the top of the script first.

## Demo build

Runs in the browser with sample data or simple rules, with no backend and no AI model:

```bash
npx vite build --mode demo
```

## Status

- The app expects a PHP/MySQL API under `/backend`, which is **not included here**. Public pages work without it; login and dashboards need it.
- Team members, testimonials and contact details are placeholder content.

Built in November and December 2025 and published to GitHub in December 2026. The interface was scaffolded with Google AI Studio.
