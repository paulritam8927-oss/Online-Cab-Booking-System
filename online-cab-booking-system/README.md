# SwiftCab — Online Cab Booking System

A full-stack real-time Online Cab Booking System built with React, Tailwind CSS, Node.js, Express, MySQL, Prisma ORM, JWT, bcrypt, and Socket.IO.

---

## Project Structure

```text
online-cab-booking-system/
├── backend/
│   ├── config/           # Environment & Prisma database client configuration
│   ├── controllers/      # Express request handlers for auth & rides
│   ├── middleware/       # JWT auth, role guards, validation, and error handling
│   ├── prisma/           # MySQL Prisma schema
│   ├── routes/           # REST API route definitions
│   ├── services/         # Business logic & atomic MySQL transactions
│   ├── socket/           # Socket.IO real-time room & event orchestration
│   ├── tests/            # Automated backend tests
│   ├── app.js            # Express application setup
│   ├── server.js         # HTTP + Socket.IO server entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/       # SVG logo and hero graphics
│   │   ├── components/   # Navbar, ProtectedRoute, StatusBadge, RideStepper, Toasts
│   │   ├── context/      # AuthContext (JWT + Socket.IO) and ToastContext
│   │   ├── pages/        # Landing, User/Driver Auth pages, User/Driver Dashboards
│   │   ├── routes/       # Role-guarded React Router setup
│   │   ├── services/     # Axios API clients & Socket.IO client helper
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── tailwind.config.js
│   └── package.json
└── .env.example
```

---

## Prerequisites

1. **Node.js** (v18+ recommended) and **npm**
2. **MySQL Server** (v8.0+ running locally, via XAMPP/WAMP, or via Docker)
3. **VS Code** (recommended editor)

---

## Running Locally in VS Code

### 1. Open the Project in VS Code
Open the folder:
```text
online-cab-booking-system
```
in VS Code (`File -> Open Folder...`).

### 2. Create the MySQL Database
Ensure MySQL Server is running on port `3306`, then create a database named `cab_booking_db` (via MySQL Workbench, phpMyAdmin, or CLI):
```sql
CREATE DATABASE cab_booking_db;
```
*(Or via Docker: `docker run --name cab-mysql -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=cab_booking_db -p 3306:3306 -d mysql:8`)*

### 3. Configure Environment Variables
Copy the example environment files:

**Backend (`backend/.env`):**
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
DATABASE_URL="mysql://root:root@localhost:3306/cab_booking_db"
JWT_SECRET="replace_with_a_strong_random_secret_key_min_32_chars"
JWT_EXPIRES_IN="7d"
```
*(Update `root:root` with your MySQL username and password. If you have no password, use `mysql://root:@localhost:3306/cab_booking_db`.)*

**Frontend (`frontend/.env`):**
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 4. Setup & Start the Backend (VS Code Terminal 1)
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```
The backend API & Socket.IO server will run at `http://localhost:5000`.

### 5. Setup & Start the Frontend (VS Code Terminal 2)
Open a second split terminal in VS Code (`Ctrl + Shift + 5`):
```bash
cd frontend
npm install
npm run dev
```
The React frontend will run at `http://localhost:5173`.
