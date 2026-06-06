# Live Ops Helpdesk — Track B Backend

Real-time helpdesk backend built with **Node.js**, **Express**, and **Socket.io**. Supports multi-agent ticket locking so two agents cannot work on the same ticket simultaneously.

## Tech Stack

- Node.js
- Express 5
- Socket.io 4
- CORS
- In-memory data stores (tickets + locks)

## Project Structure

```
live-ops-helpdesk-server/
├── index.js                  # Application entry point
├── test-client.js            # Agent A — joins dashboard and locks a ticket
├── agent-b.js                # Agent B — passive observer for broadcast testing
├── src/
│   ├── data/
│   │   └── tickets.js        # In-memory ticket store (5 sample tickets)
│   ├── services/
│   │   ├── ticketLocks.js    # In-memory lock Map
│   │   └── logger.js         # Structured console logging
│   ├── routes/
│   │   ├── index.routes.js   # GET / health check
│   │   ├── tickets.routes.js # GET /tickets
│   │   └── locks.routes.js   # GET /locks
│   ├── socket/
│   │   ├── index.js          # Socket.io init + ghost disconnect
│   │   └── handlers/
│   │       ├── dashboard.handler.js
│   │       └── lock.handler.js
│   ├── config/
│   │   └── cors.js
│   ├── app.js                # Express app
│   └── server.js             # HTTP server bootstrap
├── package.json
├── .env.example
└── README.md
```

---

## Setup Instructions

### Prerequisites

- Node.js 18+ (20 LTS recommended)
- npm

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd live-ops-helpdesk-server
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` if needed. Defaults work for local development.

### 4. Start the server

**Development (with auto-reload):**

```bash
npm run dev
```

**Production:**

```bash
npm start
```

Expected output:

```
Server running on port 5000
```

### 5. Verify the server

Open in browser or use curl:

```bash
curl http://localhost:5000/
curl http://localhost:5000/tickets
curl http://localhost:5000/locks
```

---

## REST API Documentation

### `GET /`

Health check endpoint.

**Response `200`:**

```json
{
  "message": "Live Ops Helpdesk Backend Running"
}
```

---

### `GET /tickets`

Returns all tickets from the in-memory store.

**Response `200`:**

```json
[
  {
    "id": "TICKET-101",
    "title": "Delivery Delay",
    "status": "open"
  },
  {
    "id": "TICKET-102",
    "title": "Wrong Item Received",
    "status": "open"
  },
  {
    "id": "TICKET-103",
    "title": "Payment Not Reflected",
    "status": "in_progress"
  },
  {
    "id": "TICKET-104",
    "title": "Account Access Issue",
    "status": "resolved"
  },
  {
    "id": "TICKET-105",
    "title": "Damaged Package",
    "status": "open"
  }
]
```

---

### `GET /locks`

Returns all currently active ticket locks.

**Response `200` (no locks):**

```json
[]
```

**Response `200` (with locks):**

```json
[
  {
    "ticketId": "TICKET-101",
    "agentName": "Diya"
  }
]
```

---

## Socket.io Events

Connect to: `http://localhost:5000` (or your deployed URL)

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `join_dashboard` | — | Request initial ticket list and lock state |
| `lock_ticket` | `{ ticketId, agentName }` | Attempt to lock a ticket |
| `unlock_ticket` | `{ ticketId }` | Release a ticket lock |

**`lock_ticket` example:**

```json
{
  "ticketId": "TICKET-101",
  "agentName": "Diya"
}
```

**`unlock_ticket` example:**

```json
{
  "ticketId": "TICKET-101"
}
```

---

### Server → Client

| Event | Payload | Scope | Description |
|-------|---------|-------|-------------|
| `tickets` | `Ticket[]` | Requesting client | All tickets (after `join_dashboard`) |
| `lock_status` | `Lock[]` | Requesting client | Current locks (after `join_dashboard`) |
| `ticket_locked` | `{ ticketId, agentName }` | All clients | Broadcast when a ticket is locked |
| `lock_failed` | `{ ticketId }` | Requesting client | Ticket is already locked |
| `ticket_unlocked` | `{ ticketId }` | All clients | Broadcast when a ticket is unlocked |

**Ticket shape:**

```json
{
  "id": "TICKET-101",
  "title": "Delivery Delay",
  "status": "open"
}
```

**Lock shape:**

```json
{
  "ticketId": "TICKET-101",
  "agentName": "Diya"
}
```

---

### Lock flow

1. Client emits `lock_ticket`
2. If ticket is **already locked** → server emits `lock_failed` to that client
3. If ticket is **free** → server stores lock in Map and broadcasts `ticket_locked` to **all** clients

### Unlock flow

1. Client emits `unlock_ticket`
2. Server removes lock from Map
3. Server broadcasts `ticket_unlocked` to **all** clients

### Ghost disconnect

When a client disconnects without unlocking (tab close, network drop, crash):

1. Server finds all locks owned by that socket's ID
2. Removes those locks from the Map
3. Broadcasts `ticket_unlocked` for each released ticket
4. Logs `[ghost-unlock]` on the server

No frontend action is required.

---

## Multi-Client Testing

Use three terminals to verify real-time broadcasts and ghost disconnect.

### Terminal 1 — Start server

```bash
npm run dev
```

### Terminal 2 — Agent B (observer)

Agent B joins the dashboard and listens for broadcasts. It does **not** lock any ticket.

```bash
npm run agent-b
```

Expected on connect:

```
[connect] Agent B connected | socketId=...
[tickets] [...]
[lock_status] []
```

### Terminal 3 — Agent A (locker)

Agent A joins the dashboard and locks `TICKET-101`.

```bash
npm run test-client
```

Expected:

```
[connect] Socket ID: ...
[tickets] [...]
[lock_status] []
[ticket_locked] [{ "ticketId": "TICKET-101", "agentName": "Diya" }]
[done] Test completed successfully
```

**Agent B should simultaneously receive:**

```
[ticket_locked] [{ "ticketId": "TICKET-101", "agentName": "Diya" }]
```

### Verify REST sync

```bash
curl http://localhost:5000/locks
```

Should return the active lock.

### Test ghost disconnect

1. Start Agent B: `npm run agent-b`
2. Run test-client to lock a ticket
3. Confirm Agent B sees `ticket_locked`
4. If test-client is still running, press `Ctrl+C` to disconnect without unlocking
5. Agent B should receive `ticket_unlocked`
6. Server logs should show `[ghost-unlock]`

### Test against deployed server

```bash
SERVER_URL=https://your-app.onrender.com npm run agent-b
SERVER_URL=https://your-app.onrender.com npm run test-client
```

---

## Render Deployment

### 1. Push to GitHub

Ensure `node_modules/` and `.env` are **not** committed (see `.gitignore`).

### 2. Create a Render Web Service

| Setting | Value |
|---------|-------|
| Environment | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Branch | `main` |

### 3. Set environment variables

| Variable | Value |
|----------|-------|
| `NODE_ENV` | `production` |
| `CORS_ORIGIN` | Your frontend URL (e.g. `https://your-frontend.onrender.com`) |

> **Note:** Render sets `PORT` automatically. Do not hardcode it.

### 4. Deploy and verify

```bash
curl https://your-app.onrender.com/
curl https://your-app.onrender.com/tickets
curl https://your-app.onrender.com/locks
```

### 5. Test Socket.io on Render

```bash
SERVER_URL=https://your-app.onrender.com npm run test-client
```

### Render notes

- Free tier services **spin down after inactivity**. The first request after idle may take 30–60 seconds.
- WebSockets are supported on Render web services.
- In-memory locks reset when the service restarts or redeploys.

---

## NPM Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `npm start` | `node index.js` | Start production server |
| `npm run dev` | `nodemon index.js` | Start dev server with auto-reload |
| `npm run test-client` | `node test-client.js` | Agent A test client |
| `npm run agent-b` | `node agent-b.js` | Agent B observer client |

---

## Server Logs

The server emits structured logs for key events:

```
[connect] Client connected | socketId=abc123
[dashboard] Client joined dashboard | socketId=abc123
[lock] Ticket locked | ticketId=TICKET-101 agent=Diya socketId=abc123
[unlock] Ticket unlocked | ticketId=TICKET-101 socketId=abc123
[disconnect] Client disconnected | socketId=abc123 reason=transport close
[ghost-unlock] Released 1 ticket(s) | socketId=abc123 tickets=[TICKET-101]
```

---

## Known Limitations

| Limitation | Details |
|------------|---------|
| **In-memory storage** | Tickets and locks are stored in memory. All data resets on server restart or redeploy. |
| **No database** | Not suitable for production persistence without adding a database layer. |
| **No authentication** | Any connected client can lock or unlock any ticket. |
| **No lock ownership check on unlock** | Any client can emit `unlock_ticket` for any locked ticket (ghost disconnect only checks socket ownership). |
| **Single server instance** | In-memory locks do not sync across multiple server instances. Horizontal scaling would require Redis or similar. |
| **No automated tests** | Manual testing via `test-client.js` and `agent-b.js`. |

These limitations are acceptable for **Track B** assignment scope.

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | HTTP server port |
| `CORS_ORIGIN` | `*` | Allowed origins for Express and Socket.io |
| `SERVER_URL` | `http://localhost:5000` | Server URL for test clients only |

See `.env.example` for a copy-paste template.

---

## License

ISC
