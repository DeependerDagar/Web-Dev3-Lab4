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

```text
Lab4_Secure_Connect_Communication_Platform/
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   └── noteController.js
├── events/
│   └── eventEmitter.js
├── middleware/
│   ├── authMiddleware.js
│   └── roleMiddleware.js
├── models/
│   ├── noteModel.js
│   └── userModel.js
├── result/
│   ├── api_testing_guide.md
│   ├── sample_requests.json
│   └── sample_responses.json
├── routes/
│   ├── adminRoutes.js
│   ├── authRoutes.js
│   └── noteRoutes.js
├── scripts/
│   └── createAdmin.js
├── sockets/
│   └── chatSocket.js
├── utils/
│   └── generateToken.js
├── .env.example
├── .gitignore
├── package-lock.json
├── package.json
├── README.md
└── server.js
```

---

## 3. Setup & Run (Windows VS Code Terminal)

> Use **Command Prompt (`cmd`)** in VS Code, or use `npm.cmd` in PowerShell if script execution is disabled.

1. **Install dependencies:**
   ```bat
   npm install
   ```
2. **Create `.env` from `.env.example`:**
   ```bat
   copy .env.example .env
   ```
   Update `JWT_SECRET` in `.env` with a strong random secret:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/secure_connect
   JWT_SECRET=your_random_secret_key
   JWT_EXPIRES_IN=1d
   ```
3. **Ensure MongoDB is running** on `127.0.0.1:27017` (or set a MongoDB Atlas URI in `.env`).
4. **Start the server:**
   ```bat
   npm start
   ```
5. **(Optional) Create a dev admin account:**
   ```bat
   node scripts/createAdmin.js adminuser admin@example.com Admin@123
   ```

---

## 4. API Endpoints

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/signup` | Public | Register user (`role: "user"`) |
| `POST` | `/api/auth/login` | Public | Login and get JWT |
| `GET` | `/api/notes` | JWT | Get logged-in user's notes |
| `POST` | `/api/notes` | JWT | Create a note |
| `GET` | `/api/notes/:id` | JWT (Owner) | Get a single note |
| `PUT` | `/api/notes/:id` | JWT (Owner) | Update a note |
| `DELETE` | `/api/notes/:id` | JWT (Owner) | Delete a note |
| `GET` | `/api/admin/dashboard` | JWT (Admin) | Admin stats dashboard |

Send JWT on protected routes via header:
```text
Authorization: Bearer <YOUR_JWT_TOKEN>
```

---

## 5. Socket.IO & EventEmitter

- **Socket.IO:** Connects at `http://localhost:5000` using `Authorization: Bearer <YOUR_JWT_TOKEN>`. Supports `joinRoom`, `sendMessage`, `receiveMessage`, and `disconnect`.
- **EventEmitter:** `events/eventEmitter.js` listens for `userRegistered`, `userLoggedIn`, `noteCreated`, `noteUpdated`, `noteDeleted`, and `chatMessageSent`, logging each action to the server console.

---

## 6. Testing

See [result/api_testing_guide.md](./result/api_testing_guide.md), [result/sample_requests.json](./result/sample_requests.json), and [result/sample_responses.json](./result/sample_responses.json) for exact Postman requests and expected responses.
