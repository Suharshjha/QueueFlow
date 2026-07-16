# QFlow: Queue & Token Management Platform

QFlow is a production-ready, full-stack queue management platform designed for modern enterprise operations. It provides queue organizers, administrators, and floor managers with real-time control over client flow, service speeds, analytics dashboards, and wait-time statistics.

Designed with inspiration from Notion, Stripe, and Linear, it features a glassmorphic dashboard interface, dark mode support, and animations for active operations.

---

## Architecture Overview

QFlow is structured to enforce separation of concerns, utilizing an MVC layout on the backend and a componentized state-driven hook layout on the frontend.

```text
qms/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connections, configuration environment files
│   │   ├── controllers/     # Controller layer handling express request-response mapping
│   │   ├── middleware/      # Auth validator, schema runner, error handlers
│   │   ├── models/          # Mongoose schemas (User, Queue, Token)
│   │   ├── routes/          # Express route bindings
│   │   ├── services/        # Business logic operations (DB manipulation, shift sequence logic)
│   │   ├── validators/      # request validation rules via express-validator
│   │   ├── utils/           # Shared utility classes (AppError, helpers)
│   │   ├── app.js           # Server framework configuration
│   │   └── server.js        # Entry bootstrap runner
│   └── seeds/               # Mock DB seeder scripts
├── frontend/
│   ├── src/
│   │   ├── api/             # API layer, Axios setups, react-query hook endpoints
│   │   ├── components/      # UI components (common components, cards, tables, charts)
│   │   ├── context/         # Auth contexts & Theme setups
│   │   ├── hooks/           # Domain hooks (useAuth, useQueues, useTokens)
│   │   ├── pages/           # Pages (Dashboard, Details, Analytics, History, Settings)
│   │   ├── routes/          # Protected and auth routing paths
│   │   ├── styles/          # Tailwind setup and styles
│   │   ├── utils/           # Time calculation, average computation logic
│   │   ├── App.jsx          # Route container
│   │   └── main.jsx         # Client initial render script
│   ├── tailwind.config.js   # Tailwind custom theme setup
│   └── package.json         # Client dependencies
└── README.md                # System documentation
```

---

## Environment Variables

### Backend Configuration
Create a `.env` file inside the `backend` directory containing:

```ini
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxxx.mongodb.net/qflow?retryWrites=true&w=majority
JWT_SECRET=your_jwt_signature_secret_key_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### Frontend Configuration
Vite proxies API calls in development via `vite.config.js`. No custom environment configuration is required for local dev.

---

## Installation & Local Execution

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas cluster connection string (configured in `backend/.env`)

### 1. Clone & Setup Dependencies
From the repository root, install dependencies for both the client and server:

```bash
# Navigate to backend and install
cd backend
npm install

# Navigate to frontend and install
cd ../frontend
npm install
```

### 2. Reset / Clear Database (Optional)
If you need to wipe out the database collections to start completely fresh:

```bash
cd backend
npm run db:clear
```

### 3. Start Development Servers
Run the backend and frontend servers in separate terminal panes:

#### Backend
```bash
cd backend
npm run dev
```

#### Frontend
```bash
cd frontend
npm run dev
```
Open `http://localhost:3000` in your web browser. Run the application and create your first manager account by clicking the "Register" link.

---

## API Documentation

All API requests are prefixed with `/api`. Protected routes require a Bearer JWT Token in the `Authorization` header.

### Authentication Endpoints
- **POST** `/api/auth/login` - Authenticate manager, returns JWT token and user details.
- **POST** `/api/auth/logout` - Clear manager session context.
- **GET** `/api/auth/me` - Fetch details of the authenticated manager.

### Queue Endpoints
- **GET** `/api/queues` - List all queues managed by the user (supports sorting & status filter).
- **POST** `/api/queues` - Create a new queue.
- **GET** `/api/queues/:id` - Fetch details, waiting tokens, and real-time metrics for a specific queue.
- **PUT** `/api/queues/:id` - Update queue settings (name, status).
- **DELETE** `/api/queues/:id` - Remove queue and cancel all pending tokens.

### Token Endpoints
- **POST** `/api/tokens` - Add customer to a queue (auto-generates sequential token number).
- **POST** `/api/tokens/:id/serve` - Serve the next token or begin serving a specific token.
- **POST** `/api/tokens/:id/cancel` - Cancel a token.
- **POST** `/api/tokens/:id/up` - Move a token up in priority (swap sequence numbers).
- **POST** `/api/tokens/:id/down` - Move a token down in priority (swap sequence numbers).

---

## Features & UI Design

### Manager Authentication & Security
- Secure bcrypt password hashing.
- Token validation middleware.
- Full error propagation with centralized middleware handling database validations, network timeouts, and unauthorized actions.

### Clean Dashboard Design
- Custom charts (Queue lengths, hourly workloads, average wait times) powered by `Recharts`.
- Theme context implementing high-contrast dark and slate light modes.
- Skeletons, transition layers, and toast notifications (react-hot-toast) to give instantaneous response feedback.

---

## Future Roadmap & Improvements
- **Websockets (Socket.io)**: Push automatic updates to client display monitors when tokens are reordered or served next.
- **SMS/WhatsApp Notifications**: Text users when they are close to the front of the line (e.g., "3 people ahead of you").
- **Kiosk Mode UI**: Standalone visual layout for client self-service check-in with ticket receipt printing capabilities.

---

## Deployment Guide

### Backend (Node.js & MongoDB)
1. Deploy Node.js server to platform of choice (Render, Heroku, or AWS EC2).
2. Configure MongoDB database (MongoDB Atlas is recommended).
3. Set environment variables on the hosting platform.

### Frontend (Static SPA Hosting)
1. Compile production assets using `npm run build`.
2. Deploy the resulting `dist/` directory to static hosting services (Vercel, Netlify, or AWS S3 + CloudFront).
3. Ensure CORS policies on the backend server match the static hosting origin.
