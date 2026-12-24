# Shawl Store Backend

Express API designed to run locally with `src/server.js` and on Vercel through `api/index.js`.

## Local development
```bash
cp .env.example .env
npm install
npm run dev
```

Health check: http://localhost:5000/api/health

Add a valid MongoDB Atlas connection string to `MONGODB_URI` before database-backed features are added.

## Vercel
Set the Vercel project root to `backend/` and configure:
- `MONGODB_URI`
- `FRONTEND_URL`
- `NODE_ENV=production`

The Vercel rewrite sends incoming requests to the Express entry point. Verify the deployed health endpoint after deployment.
