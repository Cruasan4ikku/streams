# Stream Demo

A video-streaming management demo with admin and user dashboards, access controls, and usage analytics.

## Run locally

Requirements: Node.js and MySQL.

```bash
npm install
npm run dev
```

In a second terminal, configure the database and Cloudflare credentials in `backend/.env`, then start the API:

```bash
cd backend
npm install
npm start
```

The frontend runs at `http://localhost:5173`; the API uses port `3000` by default. Build the frontend with `npm run build`.

Original demo media is in `backend/demo-media/`.
