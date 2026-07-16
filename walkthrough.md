# QFlow - Walkthrough of Implementation

We have successfully built and verified a production-grade, human-designed **Queue & Token Management System (QFlow)** at `D:\Coding\Projects\qms`. Below is a review of what has been accomplished.

---

## 📁 Folder Structure & Configurations

The project has been established with clean Separation of Concerns:
- **Backend**: Express app utilizing Mongoose with `dotenv`, `cors`, and `morgan` configured in `backend/package.json`.
- **Frontend**: A React setup powered by Vite & Tailwind CSS. Routing is managed via `react-router-dom`, requests via `axios`, state synchronization with `@tanstack/react-query`, animations with `framer-motion`, and charts using `recharts`.

---

## ⚙️ Backend Implementation

We developed a robust, reliable, and decoupled backend:
* **Models**:
  * [User.js](file:///D:/Coding/Projects/qms/backend/src/models/User.js): Holds manager credentials and implements pre-save bcrypt password hashing and comparative instance methods.
  * [Queue.js](file:///D:/Coding/Projects/qms/backend/src/models/Queue.js): Stores queue configurations.
  * [Token.js](file:///D:/Coding/Projects/qms/backend/src/models/Token.js): Holds state of individual visitor queues including sequence, status (`waiting`, `serving`, `completed`, `cancelled`), and time markers.
* **Services & Business Logic**:
  * [authService.js](file:///D:/Coding/Projects/qms/backend/src/services/authService.js): Signs JWT tokens and manages manager authentication.
  * [queueService.js](file:///D:/Coding/Projects/qms/backend/src/services/queueService.js): Calculates complex analytics (average wait time, longest wait, hourly arrival rates) and manages CRUD.
  * [tokenService.js](file:///D:/Coding/Projects/qms/backend/src/services/tokenService.js): Handles sequential token assignment, priority shifting, and automated cancellation/completion workflows.
* **Controllers, Routes, & Middleware**:
  * Decoupled controllers and routes to process HTTP requests.
  * Implemented [validate.js](file:///D:/Coding/Projects/qms/backend/src/middleware/validate.js) for sanitizing input, [authMiddleware.js](file:///D:/Coding/Projects/qms/backend/src/middleware/authMiddleware.js) for JWT session verification, and [errorHandler.js](file:///D:/Coding/Projects/qms/backend/src/middleware/errorHandler.js) to catch and properly format database/server/JWT exceptions.

---

## 🎨 Frontend Implementation

The client application features a sleek, high-fidelity user interface built without generic UI kits (no Bootstrap or basic templates):
* **Custom Styling**: Extended theme in [tailwind.config.js](file:///D:/Coding/Projects/qms/frontend/tailwind.config.js) including the `Inter` font, soft custom shadows, a modern violet color palette, and smooth theme transitioning.
* **State & APIs**: Setup a central [client.js](file:///D:/Coding/Projects/qms/frontend/src/api/client.js) with auto-attaching auth headers, automatic redirect to login upon session expiration, and structured endpoint definitions in [endpoints.js](file:///D:/Coding/Projects/qms/frontend/src/api/endpoints.js).
* **Components & Shell**:
  * [Layout.jsx](file:///D:/Coding/Projects/qms/frontend/src/components/common/Layout.jsx) provides a modern sidebar layout supporting collapsible mobile views, a top navbar, and easy theme/logout controls.
  * [Login.jsx](file:///D:/Coding/Projects/qms/frontend/src/pages/Login.jsx) presents an elegant login / registration form.
  * [Dashboard.jsx](file:///D:/Coding/Projects/qms/frontend/src/pages/Dashboard.jsx) aggregates queues, showcases summary statistics, and monitors active channels.
  * [QueueDetails.jsx](file:///D:/Coding/Projects/qms/frontend/src/pages/QueueDetails.jsx) provides full queue-controlling power (adding, moving up/down, cancelling, or serving next).
  * [Analytics.jsx](file:///D:/Coding/Projects/qms/frontend/src/pages/Analytics.jsx) displays real-time responsive charts for key metrics.
  * [History.jsx](file:///D:/Coding/Projects/qms/frontend/src/pages/History.jsx) and [Profile.jsx](file:///D:/Coding/Projects/qms/frontend/src/pages/Profile.jsx) present history logs and administrator profile details respectively.

---

## 🚀 How to Run the Project in VS Code Terminal

To launch the project, please follow these steps:

### 1. Prerequisite: Configure MongoDB Atlas
The project is configured to connect to your MongoDB Atlas cluster via the `MONGODB_URI` environment variable in the `backend/.env` file. Ensure that the database cluster is active and your network access permissions allow connections.

### 2. Start the Backend
Open a terminal window in VS Code and navigate to the backend folder:
```powershell
cd D:\Coding\Projects\qms\backend
npm run dev
```
*This will spin up the API server at `http://localhost:5000`.*

### 3. Clear/Reset the Database (Optional)
If you want to wipe the collections and start with an empty database:
```powershell
cd D:\Coding\Projects\qms\backend
npm run db:clear
```
Since there is no default dummy data in the database, you can simply run the application and create a fresh manager account using the **Register** link on the login screen.

### 4. Start the Frontend
Open a new terminal window in VS Code and run:
```powershell
cd D:\Coding\Projects\qms\frontend
npm run dev
```
*This starts the Vite development server, typically at `http://localhost:3000` or `http://localhost:5173`. Open this URL in your web browser.*
