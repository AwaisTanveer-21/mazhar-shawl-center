# Shawl Store

JavaScript-based shawl e-commerce starter.

## Structure
- `frontend/`: Next.js App Router + React + Tailwind CSS
- `backend/`: Express.js API + MongoDB/Mongoose
- `documentation/`: project notes

## Requirements
- Node.js 20.9+ (use a current Node.js LTS release)
- npm
- MongoDB Atlas account for hosted database

## Install
Open two terminals.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:3000

### Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Backend runs at http://localhost:5000

Check:
- http://localhost:5000/api/health

## Environment
Set `MONGODB_URI` in `backend/.env`.
Do not commit `.env` or expose database credentials in frontend code.

## Deployment
Deploy `frontend/` and `backend/` as separate Vercel projects, each with its own project root.
Configure environment variables in Vercel. The backend's Vercel entry point is in `backend/api/index.js`.
