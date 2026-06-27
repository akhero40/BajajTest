# BFHL — Chitkara Full Stack Challenge · Round 1

REST API + Frontend for the Node Hierarchy Explorer challenge.

## Project Structure

```
bfhl-challenge/
├── backend/
│   ├── index.js          # Express server
│   ├── processor.js      # Core logic (validation, trees, cycles)
│   └── package.json
├── frontend/
│   └── public/
│       └── index.html    # Single-page app
├── render.yaml           # Render deployment
├── vercel.json           # Vercel deployment (frontend)
├── Procfile              # Railway / Heroku
└── .gitignore
```

## API

**POST /bfhl**

```json
// Request
{ "data": ["A->B", "A->C", "B->D", "hello"] }

// Response
{
  "user_id": "yourname_ddmmyyyy",
  "email_id": "you@chitkara.edu.in",
  "college_roll_number": "2310XXXXXX",
  "hierarchies": [...],
  "invalid_entries": ["hello"],
  "duplicate_edges": [],
  "summary": { "total_trees": 1, "total_cycles": 0, "largest_tree_root": "A" }
}
```

## Local Development

```bash
cd backend
npm install
node index.js
# API at http://localhost:3000/bfhl

# Frontend: just open frontend/public/index.html in a browser
```

## ⚠️ Before deploying — fill in your credentials

Edit `backend/index.js` and replace the `IDENTITY` object:

```js
const IDENTITY = {
  user_id: "yourname_ddmmyyyy",         // e.g. "johndoe_17091999"
  email_id: "your.email@chitkara.edu.in",
  college_roll_number: "2310XXXXXX",
};
```

## Deployment

### Backend → Render
1. Push repo to GitHub
2. New Web Service → connect repo → Root Dir: `backend`
3. Build: `npm install` | Start: `node index.js`
4. Copy the service URL → paste into the frontend's API URL field

### Frontend → Vercel / Netlify
- Vercel: `vercel --cwd frontend/public`
- Netlify: Drag-and-drop `frontend/public/` folder

### All-in-one → Railway
- Connect repo, Railway auto-detects `Procfile` and runs the backend
- For frontend, add a second service pointing to `frontend/public`
