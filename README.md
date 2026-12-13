# Lab 4 – Secure Connect and Communication Platform

**Subject:** Web Dev III (Unit 4)  
**Stack:** Node.js, Express.js, MongoDB (`mongodb` driver), `bcrypt`, `jsonwebtoken`, `dotenv`, `socket.io`, `EventEmitter`

---

## 1. Overview & Objectives

A beginner-friendly Node.js backend implementing:
- Secure signup and login with `bcrypt` password hashing
- Stateless JWT authentication (`jsonwebtoken`)
- Role-Based Access Control (`user` and `admin`)
- Protected Notes CRUD API with per-user ownership checks in MongoDB
- Authenticated real-time room chat with Socket.IO
- Decoupled console activity logging with Node.js `EventEmitter`

---
## 2. Project Structure

Lab4_Secure_Connect_Communication_Platform/
├── config/db.js                # MongoDB connection & indexes
├── controllers/
│   ├── authController.js       # Signup & login handlers
│   └── noteController.js       # Notes CRUD & ownership validation
├── events/eventEmitter.js      # EventEmitter instance & listeners
├── middleware/
│   ├── authMiddleware.js       # JWT Bearer verification
│   └── roleMiddleware.js       # Role-based access check
├── models/
│   ├── noteModel.js            # MongoDB queries for notes
│   └── userModel.js            # MongoDB queries for users
├── routes/
│   ├── adminRoutes.js          # Admin dashboard route
│   ├── authRoutes.js           # /api/auth routes
│   └── noteRoutes.js           # /api/notes routes
├── scripts/createAdmin.js      # Dev-only initial admin script
├── sockets/chatSocket.js       # Socket.IO JWT auth & chat events
├── utils/generateToken.js      # JWT signing helper
├── result/
│   ├── api_testing_guide.md    # Postman & Socket.IO test steps
│   ├── sample_requests.json    # Sample request payloads
│   └── sample_responses.json   # Sample response payloads
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js

---




## 3. Setup & Run (Windows VS Code Terminal)

> Use **Command Prompt (`cmd`)** in VS Code, or use `npm.cmd` in PowerShell if script execution is disabled.

1. Install dependencies:
   npm install
2. Create `.env` from `.env.example`:
   copy .env.example .env
   Update `JWT_SECRET` in `.env` with a strong random secret:
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/secure_connect
   JWT_SECRET=your_random_secret_key
   JWT_EXPIRES_IN=1d
3. Ensure MongoDB is running on `127.0.0.1:27017` (or set a MongoDB Atlas URI in `.env`).
4. Start the server:
   npm start
5. (Optional) Create a dev admin account:
   node scripts/createAdmin.js adminuser admin@example.com Admin@123

---

## 4. API Endpoints

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | /api/auth/signup | Public | Register user (role: "user") |
| POST | /api/auth/login | Public | Login and get JWT |
| GET | /api/notes | JWT | Get logged-in user's notes |
| POST | /api/notes | JWT | Create a note |
| GET | /api/notes/:id | JWT (Owner) | Get a single note |
| PUT | /api/notes/:id | JWT (Owner) | Update a note |
| DELETE | /api/notes/:id | JWT (Owner) | Delete a note |
| GET | /api/admin/dashboard | JWT (Admin) | Admin stats dashboard |

Send JWT on protected routes via header:
Authorization: Bearer <YOUR_JWT_TOKEN>

---

## 5. Socket.IO & EventEmitter

- Socket.IO: Connects at http://localhost:5000 using `Authorization: Bearer <YOUR_JWT_TOKEN>`. Supports `joinRoom`, `sendMessage`, `receiveMessage`, and `disconnect`.
- EventEmitter: `events/eventEmitter.js` listens for `userRegistered`, `userLoggedIn`, `noteCreated`, `noteUpdated`, `noteDeleted`, and `chatMessageSent`, logging each action to the server console.

---

## 6. Testing

See result/api_testing_guide.md, result/sample_requests.json, and result/sample_responses.json for exact Postman requests and expected responses.
