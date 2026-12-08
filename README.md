# NIFES Fellowship Attendance

A full-stack attendance management system for Nigeria Fellowship of Evangelical Students (NIFES) fellowship meetings. It provides session-based QR check-ins, member registration, live roll call, and attendance analytics.

The application has two parts:

- **Backend:** Node.js, Express, Mongoose, MongoDB/JSON local storage
- **Frontend:** Next.js, React, Tailwind CSS

The deployed backend is available at `https://nifes-attendance.onrender.com`.

## Features

### Attendance and sessions
- Create and activate fellowship sessions
- Generate a QR code for `/attend/[sessionId]`
- Open projector/fullscreen mode for displaying the QR code
- Automatically deactivate the previous session when a new session starts
- Record returning and first-time member check-ins
- Prevent duplicate attendance for the same member and session

### Member management
- Search and select returning members by name, phone, or email
- Register first-time members with name, phone, email, and campus/lodge address
- Maintain a searchable member directory
- Mark attendance manually
- Delete members and their MongoDB attendance records

### Dashboard and reporting
- View total members, present members, first-timers, and unmarked members
- View a live attendance stream with recent check-ins
- Open WhatsApp directly from a member's record
- Review a full roll call and member status
- View historical session and retention analytics
- Export recent session analytics as CSV

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Fellowship dashboard, active session, live stream, and QR code |
| `/attend/[sessionId]` | Mobile check-in page for QR code users |
| `/rollcall` | Full member roll call and manual attendance |
| `/members` | Alias of the roll-call/member directory view |
| `/data` | Historical analytics and CSV export |

## Project structure

```text
nifes-attendance/
├── server.js                 # Express application and route registration
├── config/db.js              # MongoDB connection and fallback status
├── services/localStore.js    # JSON-based offline storage
├── models/                  # Mongoose models
├── routes/                  # Express API route handlers
├── frontend/
│   ├── pages/               # Next.js routes
│   ├── components/          # Dashboard, QR, modal, and directory components
│   ├── public/              # Static assets
│   └── styles/              # Tailwind/global styles
├── package.json             # Backend dependencies and scripts
├── vercel.json              # Backend Vercel routing
└── .env.example             # Backend environment template
```

## Requirements

- Node.js 18 or newer
- npm
- MongoDB Atlas or a local MongoDB instance (optional)

MongoDB is optional because the backend includes a local JSON fallback.

## Local setup

### 1. Clone and install

```bash
git clone <repository-url>
cd nifes-attendance
npm install
cd frontend
npm install
cd ..
```

### 2. Configure the backend

Copy the example environment file:

```bash
cp .env.example .env
```

Set the values in `.env`:

```dotenv
PORT=5000
FRONTEND_URL=http://localhost:3000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
```

- `PORT`: Express server port. It defaults to `5000`.
- `FRONTEND_URL`: Base URL used in QR codes and for CORS.
- `MONGODB_URI`: MongoDB connection string.

Do not commit real database credentials. If a credential is committed to Git or an environment file, rotate it in MongoDB and update the deployment environment.

If `MONGODB_URI` is missing or unreachable, the backend automatically uses `data/fellowship_data.json`. The `data/` directory is ignored by Git.

### 3. Start the backend

From the project root:

```bash
npm start
```

The API runs at `http://localhost:5000`. Visit `http://localhost:5000/` to verify that it is running.

### 4. Start the frontend

In a second terminal:

```bash
cd frontend
npm run dev
```

Open `http://localhost:3000`.

By default, frontend pages use `https://nifes-attendance.onrender.com`. To use a different backend, set `API_URL` in the frontend process environment:

```dotenv
API_URL=http://localhost:5000
```

Restart `npm run dev` after changing frontend environment variables.

## Storage modes

### MongoDB mode

When `MONGODB_URI` is present and MongoDB connects successfully, the application stores data in these collections:

- `sessions`
- `members`
- `attendances`
- `attendees`

The models are in `models/Session.js`, `models/Member.js`, `models/AttendanceRecord.js`, and `models/Attendee.js`.

### Local JSON mode

If MongoDB is not configured or cannot be reached, the backend uses `data/fellowship_data.json` and creates seed data on first use.

Local mode supports sessions, members, and attendance records used by the dashboard and check-in flow. The JSON file should be considered development/offline storage rather than a multi-instance production database.

## API reference

### Sessions

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/sessions` | List all sessions |
| `GET` | `/api/sessions/active` | Get the active session |
| `GET` | `/api/sessions/:id` | Get a session |
| `POST` | `/api/sessions` | Create and activate a session |

Example:

```json
POST /api/sessions
{
  "name": "Sunday Worship Service"
}
```

### Members

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/members` | List members |
| `POST` | `/api/members` | Register a member and mark attendance |
| `DELETE` | `/api/members/:id` | Delete a member and their attendance records |

Example:

```json
POST /api/members
{
  "sessionId": "650e1f7a9c8b4e2a1d000001",
  "name": "Samuel Adeyemi",
  "email": "samuel@example.com",
  "phone": "08012345678",
  "address": "Block D, Room 12"
}
```

### Attendance

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/attendance` | Find/create a member and mark attendance |
| `GET` | `/api/attendance/current` | List attendance records with member and session details |
| `POST` | `/api/scan` | QR/mobile check-in for existing or new members |

The `/api/scan` endpoint requires `phone` and `sessionId`, and accepts `name`, `email`, and `address`.

### Attendees

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/attendees` | Add a simple attendee registration |
| `GET` | `/api/attendees/:sessionId` | List simple attendees for a session |

The frontend's main QR check-in flow uses `/api/scan`; `/api/attendees` is a separate attendee-registration route.

## Typical workflow

1. Start the backend and frontend.
2. Open the dashboard.
3. Create or activate a fellowship session.
4. Display the generated QR code in projector mode.
5. Members open `/attend/:sessionId` by scanning or opening the displayed link.
6. Returning members search by name, phone, or email.
7. New members enter their details.
8. The dashboard and roll call update with the latest check-ins.
9. Use `/data` to review turnout and export recent sessions.

## Deployment

### Backend

The root `vercel.json` configures `server.js` as the Vercel Node entry point and forwards routes to it.

For Render or another Node host:

- **Build/start command:** `npm start`
- **Root directory:** project root
- **Runtime:** Node.js
- **Required environment variable:** `MONGODB_URI` (recommended for persistent production data)
- **Recommended environment variables:** `FRONTEND_URL`, `PORT`

Set `FRONTEND_URL` to the frontend's public origin so CORS accepts frontend requests.

### Frontend

From `frontend/`, deploy to Vercel or another Next.js host:

- **Framework preset:** Next.js
- **Root directory:** `frontend`
- **Build command:** `npm run build`
- **Environment variable:** `API_URL=https://nifes-attendance.onrender.com`

The included `frontend/vercel.json` is routing configuration for static Next.js/Vercel deployments.

## Scripts

Backend:

```bash
npm start
```

Frontend:

```bash
cd frontend
npm run dev
npm run build
npm run start
```

## Troubleshooting

### CORS origin rejected

Confirm that the frontend origin exactly matches `FRONTEND_URL`, and restart the backend after changing it. Local development allows `http://localhost:3000`.

### The frontend still uses the wrong API

The frontend defaults to `https://nifes-attendance.onrender.com`. Set `API_URL` for the frontend process and restart the Next.js development server or redeploy the frontend.

### MongoDB is not connecting

Check `MONGODB_URI`, database credentials, Atlas network access, and cluster availability. The backend will log a warning and continue in local JSON mode.

### A QR code opens the wrong frontend URL

Set `FRONTEND_URL` to the public frontend origin used to open the attendance page, then create a new session.

### Duplicate check-ins appear

Attendance is unique by member and session in MongoDB mode. If an existing member has a conflicting or missing `email`/`phone`, QR check-in may create a separate member; keep member contact details consistent.

## License

MIT
