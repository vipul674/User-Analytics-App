# Simple User Analytics Application

A high-performance, lightweight, full-stack user analytics and telemetry tracking platform. The application captures page views and interactive mouse clicks (with normalized viewport coordinates) via an embeddable tracker script, stores them in MongoDB, and presents a sleek, premium dark-mode dashboard for user journey exploration and heatmaps.

---

## 🏗️ Architecture & Flow Overview

```mermaid
sequenceDiagram
    participant UserBrowser as User Browser (Demo Page)
    participant Tracker as Vanilla JS Tracker
    participant Backend as Express API Server
    participant DB as MongoDB Atlas / Local
    participant AdminDashboard as React Dashboard (Vite)

    UserBrowser->>Tracker: Loads Demo Page (HTML)
    activate Tracker
    Tracker->>Tracker: Reads or Generates Session ID (localStorage/memory fallback)
    Tracker->>Backend: HTTP POST /api/events (page_view)
    deactivate Tracker

    UserBrowser->>Tracker: Clicks Button / Element
    activate Tracker
    Tracker->>Backend: HTTP POST /api/events (click + relative coords & viewport)
    deactivate Tracker

    Backend->>DB: Stores Event Document
    AdminDashboard->>Backend: Polls API /api/sessions & /api/health
    Backend->>DB: Aggregates sessions (event counts, first/last seen)
    Backend-->>AdminDashboard: Returns Session / Stats details
    AdminDashboard->>Backend: GET /api/heatmap?url=index.html
    Backend-->>AdminDashboard: Returns normalized click list
    AdminDashboard->>AdminDashboard: Renders click circles on responsive mockup
```

---

## ✅ Assignment Requirement Checklist

- [x] **Embeddable Tracking Script**: A Vanilla JS tracker (`tracker/tracker.js`) that can be loaded dynamically into any website.
- [x] **Standard Event Types**: Captures and reports both page views (`page_view`) and client clicks (`click`).
- [x] **Payload Completeness**: Events include `sessionId`, `eventType`, `pageUrl`, and `timestamp`. Click events include client `x` / `y` coordinates, screen dimensions `viewportWidth` / `viewportHeight`, and user-agent string.
- [x] **Session Persistence**: Session identifiers are persisted in browser `localStorage` and recover gracefully using memory tokens if storage permissions are restricted.
- [x] **REST Backend**: Events are transmitted to a custom Express API endpoint (`POST /api/events`).
- [x] **Database Store**: Backed by a MongoDB document store with indexed query filters for high scalability.
- [x] **Dashboard Sessions Explorer**: React dashboard lists active sessions sorted chronologically.
- [x] **User Journey Trace**: Selectable session display showing chronological event sequences and elapsed timings.
- [x] **Click Heatmap**: Selectable page URL heatmap mapping click densities using normalized viewport proportions overlaying a mockup canvas.
- [x] **Clean Repository Submission**: Structured repository, clear instructions, tech stacks, and no committed environment files.

---

## 🚀 Tech Stack

- **Tracker**: Vanilla JavaScript (Embedded telemetry collector)
- **Frontend Dashboard**: React 19 + Vite + Tailwind CSS (Premium Dark Layout)
- **Backend API**: Node.js + Express (CORS enabled, Structured Route/Controller schema)
- **Database**: MongoDB (Mongoose Schema, Indexed query optimization)

---

## 📂 Project Structure

```text
User-Analytics/
├── client/           # React Admin Dashboard (Vite + Tailwind)
│   ├── src/
│   │   ├── components/   # Interactive Heatmap & Journey Timeline components
│   │   ├── pages/        # Dashboard Views (Sessions, Heatmaps)
│   │   └── api.js        # Axios instance configured with VITE_API_BASE_URL
│   ├── eslint.config.js  # ESLint rules configuration
│   └── package.json      # Client script manifests
├── server/           # Express REST API (Node.js)
│   ├── src/
│   │   ├── controllers/  # Event, Session & Heatmap route handlers
│   │   ├── models/       # Event Mongoose Document definitions
│   │   ├── routes/       # Express route mapping definitions
│   │   ├── db.js         # Mongoose connection setup & lifecycle listeners
│   │   └── index.js      # App entry, CORS handlers & Health checking
│   └── package.json      # Server dependencies and runners
├── tracker/          # Vanilla JavaScript Tracker Script
│   └── tracker.js    # Embeddable script with localStorage security fallbacks
├── demo-page/        # E-Commerce Sandbox client page for telemetry seeding
│   └── index.html    # Demo Page with inline visual logger panel
├── package.json      # Unified workspace execution scripts
└── README.md         # Developer instructions & system documentation
```

---

## ⚡ How to Test in 5 Minutes (Quick Start)

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [MongoDB](https://www.mongodb.com/) (Running locally on default port `27017` or configured via remote URI)
  
> [!TIP]
> If you have Docker installed, you can spin up a local MongoDB instance instantly:
> ```bash
> docker run -d --name analytics-mongo -p 27017:27017 mongo:latest
> ```

### 1. Unified Setup & Install
From the project root directory, run the following command to install all root, server, and client dashboard dependencies:
```bash
npm run install:all
```

### 2. Configure Environments
Copy the template environment configurations:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### 3. Run the Application
Start the backend server and client dashboard concurrently:
```bash
npm run dev
```
- **Backend server** runs at `http://localhost:5000`
- **Dashboard client** opens at `http://localhost:5173`

### 4. Seed and Track Events
1. Open the local file `demo-page/index.html` in your web browser.
2. Under the hood, this loads the `tracker/tracker.js` telemetry script.
3. Click around on various page elements (e.g., "Add to Cart", "View Product") to generate interaction events.
4. An inline **Telemetry Tracker Console** overlay will appear in the bottom-right corner of the demo page to show events transferring in real-time.
5. Open `http://localhost:5173` to see your user session, journey timeline, and heatmaps updating dynamically.

---

## ⚙️ Environment Variables

### Server Config (`server/.env`)
- `PORT` (Default: `5000`): Port for the Express backend.
- `MONGODB_URI` (Default: `mongodb://localhost:27017/causalfunnel_analytics`): MongoDB local or cluster connection URI.
- `CLIENT_ORIGIN` (Default: `http://localhost:5173`): Trusted CORS origin. Set to `*` to allow any domain.

### Client Config (`client/.env`)
- `VITE_API_BASE_URL` (Default: `http://localhost:5000/api`): Address of the backend Express router.

---

## 📡 API Endpoints

### `GET /api/health`
Checks backend and database connectivity.
- **Success Response (200 OK)**:
  ```json
  {
    "status": "ok",
    "database": "connected",
    "timestamp": "2026-06-19T09:14:00.000Z"
  }
  ```
- **Error Response (503 Service Unavailable)**:
  ```json
  {
    "status": "error",
    "database": "disconnected",
    "timestamp": "2026-06-19T09:14:00.000Z"
  }
  ```

### `POST /api/events`
Ingest an interaction event.
- **Request Body (page_view)**:
  ```json
  {
    "sessionId": "sess_1718816400000_abc123",
    "eventType": "page_view",
    "pageUrl": "index.html",
    "timestamp": "2026-06-19T09:14:00.000Z",
    "viewportWidth": 1920,
    "viewportHeight": 1080,
    "userAgent": "Mozilla/5.0..."
  }
  ```
- **Request Body (click)**:
  ```json
  {
    "sessionId": "sess_1718816400000_abc123",
    "eventType": "click",
    "pageUrl": "index.html",
    "timestamp": "2026-06-19T09:14:05.000Z",
    "x": 482,
    "y": 621,
    "viewportWidth": 1920,
    "viewportHeight": 1080,
    "userAgent": "Mozilla/5.0..."
  }
  ```

### `GET /api/sessions`
Returns aggregate statistics of tracked sessions, sorted by last interaction time.
- **Response**:
  ```json
  [
    {
      "sessionId": "sess_1718816400000_abc123",
      "eventCount": 5,
      "firstSeen": "2026-06-19T09:14:00.000Z",
      "lastSeen": "2026-06-19T09:14:05.000Z",
      "pagesVisited": ["index.html"],
      "viewCount": 1,
      "clickCount": 4
    }
  ]
  ```

### `GET /api/sessions/:sessionId/events`
Returns all chronological events for a specific session ID, sorted by timestamp.

### `GET /api/heatmap?url=<pageUrl>`
Returns only `click` events mapped to a specific page URL, used for plot rendering.

### `GET /api/pages`
Returns a list of unique page urls that have recorded event histories.

---

## 🎯 Heatmap Scaling & Coordinate Normalization

A key challenge with heatmaps is displaying clicks correctly across devices with different screen sizes. Our dashboard handles this using **Viewport Coordinate Normalization**:

1. **Capture**: The tracker captures coordinates `x` and `y` relative to the user's viewport (`event.clientX` and `event.clientY`), alongside the client's current `viewportWidth` and `viewportHeight`.
2. **Normalize**: When rendering, coordinates are mapped to percentages relative to the screen width and height:
   $$\text{normalizedX} = \left(\frac{x}{\text{viewportWidth}}\right) \times 100$$
   $$\text{normalizedY} = \left(\frac{y}{\text{viewportHeight}}\right) \times 100$$
3. **Render**: The dashboard places click markers using CSS absolute positions (`left: normalizedX%`, `top: normalizedY%`) inside a simulated canvas shell matching the original aspect layout. This guarantees markers hover over identical visual components regardless of the reviewer's monitor resolution.

---

## 💎 Design & Visual Polish

- **Harmony Color Design**: Tailored HSL backgrounds and cards styled with modern indigo, pink, and emerald indicators.
- **Interactive States**: Smooth loading placeholders, interactive card selections, and responsive hover transitions.
- **Visual Mockups**: An toggleable on-screen simulated browser viewport matching the demo landing structure to represent exact click overlays.
- **Resilient Fallbacks**: Explicit Empty, Offline database connection failure widgets, and inline instructions on how to seed test logs.

---

## 💡 Assumptions & Trade-offs

1. **Local Sandbox Execution**: The tracker uses relative script imports to support opening the demo-page directly via `file://` protocol. Correspondingly, backend CORS policies permit the `"null"` origin sent by local browser file scripts.
2. **LocalStorage Security**: LocalStorage access can throw errors under third-party tracking policies or incognito windows. We implemented a memory-fallback session lifecycle cache inside `tracker.js` to ensure the tracking script remains functional without crashing host pages.
3. **Viewport Heatmap Tracking**: Coordinates are captured relative to the viewport. For complex, scrollable documents, page-coordinate tracking (`pageX`/`pageY`) is preferred. Viewport normalization was selected because it matches the static single-screen layout of the interactive e-commerce sandbox mockup.

---

## 🔮 Future Improvements
- **Network Queue & Event Buffering**: Aggregate events in memory and dispatch them in batches (or during page exit via navigator.sendBeacon) to minimize fetch round-trips.
- **Element-Relative Target Selectors**: Record unique CSS selectors (e.g., `#add-to-cart`) alongside click coordinates to create click heatmaps mapped to DOM elements instead of coordinate positions.
- **Server Cache Aggregation**: Utilize Redis to cache session lists and stats to alleviate heavy mongo aggregations in high-traffic deployments.

---

## 🖼️ Dashboard Preview

*(Screenshots can be placed in this folder to preview the dashboard interface)*
- **Sessions view**: Live tracking timelines with elapsed time durations.
- **Heatmap view**: Scatter circles showing click distributions.
