# Lab 4 – Secure Connect and Communication Platform

**Subject:** Web Dev III (Unit 4)  
**Runtime & Stack:** Node.js, Express.js, MongoDB (Native Node.js Driver), bcrypt, JSON Web Tokens (JWT), dotenv, Socket.IO, Node.js EventEmitter

---

## 1. Project Overview

**Secure Connect and Communication Platform** is a backend application built with Node.js and Express.js that demonstrates secure user authentication, role-based access control (RBAC), ownership-enforced CRUD operations on personal notes, real-time chat communication using Socket.IO, and event-driven logging using Node.js `EventEmitter`.

The project uses only the official **MongoDB Node.js driver** (without Mongoose or external authentication frameworks) so every database query, password hash, JWT check, and socket event stays transparent and easy to explain during practical examinations and viva.

---

## 2. Objectives

- Implement secure user registration and login with `bcrypt` password hashing.
- Generate and verify stateless JSON Web Tokens (`jsonwebtoken`) for API and WebSocket authentication.
- Enforce Role-Based Access Control (`user` and `admin` roles) and prevent privilege escalation.
- Build a protected Notes CRUD API backed by MongoDB where users can only access their own notes.
- Enable authenticated real-time room chat with Socket.IO.
- Decouple console activity logging from controllers using Node.js `EventEmitter`.

---

## 3. Technologies Used

| Technology | Purpose |
| --- | --- |
| **Node.js** | JavaScript backend runtime |
| **Express.js** | REST API routing and middleware |
| **MongoDB & `mongodb` driver** | NoSQL database and native driver queries |
| **bcrypt** | Salted password hashing and verification |
| **jsonwebtoken** | Signing and verifying JWT tokens |
| **dotenv** | Loading environment variables from `.env` |
| **Socket.IO** | Authenticated real-time room chat |
| **Node.js `events` (`EventEmitter`)** | Event-driven activity logging |

---

## 4. Project Directory Structure

```text
Lab4_Secure_Connect_Communication_Platform/
├── config/
│   └── db.js                   # MongoDB connection and index setup
├── controllers/
│   ├── authController.js       # Signup and login logic
│   └── noteController.js       # Notes CRUD and ownership checks
├── events/
│   └── eventEmitter.js         # EventEmitter instance and listeners
├── middleware/
│   ├── authMiddleware.js       # Bearer JWT verification
│   └── roleMiddleware.js       # Role-based access control (RBAC)
├── models/
│   ├── noteModel.js            # MongoDB queries for notes collection
│   └── userModel.js            # MongoDB queries for users collection
├── result/
│   ├── api_testing_guide.md    # Step-by-step Postman & Socket.IO guide
│   ├── sample_requests.json    # Sample JSON request payloads
│   └── sample_responses.json   # Sample JSON API responses
├── routes/
│   ├── adminRoutes.js          # Protected admin-only routes
│   ├── authRoutes.js           # /api/auth/signup and /api/auth/login
│   └── noteRoutes.js           # /api/notes CRUD endpoints
├── scripts/
│   └── createAdmin.js          # Development-only initial admin creator
├── sockets/
│   └── chatSocket.js           # Socket.IO JWT auth and chat events
├── utils/
│   └── generateToken.js        # JWT helper using JWT_SECRET
├── .env.example                # Environment variable template
├── .gitignore                  # Excludes node_modules and .env
├── package.json                # Dependencies and npm scripts
├── README.md                   # Project documentation
└── server.js                   # Application entry point
```

---

## 5. Features

1. **User Signup (`POST /api/auth/signup`)**: Validates inputs, blocks self-assigned `admin` roles, checks duplicate emails, hashes passwords with `bcrypt`, stores users with default role `"user"`, and emits `userRegistered`.
2. **User Login (`POST /api/auth/login`)**: Verifies credentials with `bcrypt.compare()`, returns a signed JWT containing `id` and `role`, never exposes password hashes, and emits `userLoggedIn`.
3. **JWT Authentication Middleware**: Validates `Authorization: Bearer <token>` headers and rejects missing/invalid/expired tokens with `401 Unauthorized`.
4. **Role-Based Access Control (RBAC)**: Restricts `GET /api/admin/dashboard` to `"admin"` users (`403 Forbidden` for `"user"`), with a safe development-only CLI script to create an initial admin.
5. **Secure Notes API**: Full CRUD (`/api/notes`) protected by JWT and strict per-user ownership checks, with `createdAt` and `updatedAt` timestamps.
6. **Real-Time Chat (Socket.IO)**: Authenticates socket handshakes via JWT, supports `joinRoom`, `sendMessage`, `receiveMessage`, and `disconnect`, and broadcasts messages with `username` and `timestamp`.
7. **Event-Driven Architecture (`EventEmitter`)**: Emits and logs `userRegistered`, `userLoggedIn`, `noteCreated`, `noteUpdated`, `noteDeleted`, and `chatMessageSent`.

---

## 6. Installation & Setup (Windows VS Code Terminal)

Open the extracted project folder in **VS Code** and open the integrated terminal (`Ctrl + ~`).

> **Note for Windows PowerShell users:** If PowerShell blocks `npm` with an execution policy error (`running scripts is disabled on this system`), either switch the VS Code terminal profile to **Command Prompt (`cmd`)** or run `npm.cmd` instead of `npm`.

### Step 1: Install Dependencies

```bat
npm install
```

*(In PowerShell if `npm.ps1` is restricted, run `npm.cmd install`.)*

### Step 2: Configure Environment Variables

Create a `.env` file in the root folder by copying `.env.example`:

**Using Command Prompt (`cmd`):**
```bat
copy .env.example .env
```

**Using PowerShell:**
```powershell
Copy-Item .env.example .env
```

Open `.env` and update `JWT_SECRET` with a long, random string:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/secure_connect
JWT_SECRET=my_super_secret_random_key_for_lab4_2026
JWT_EXPIRES_IN=1d
```

### Step 3: Configure and Start MongoDB

- **Option A – Local MongoDB Community Server:**
  1. Ensure MongoDB is installed and running on `127.0.0.1:27017`.
  2. To verify or start MongoDB manually in a separate terminal:
     ```bat
     "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe" --dbpath C:\data\db
     ```
     *(Adjust the version folder if you have MongoDB 7.0/8.0 installed, or ensure the MongoDB Windows Service is running.)*
  3. Keep `MONGODB_URI=mongodb://127.0.0.1:27017/secure_connect` in `.env`.
- **Option B – MongoDB Atlas:**
  Replace `MONGODB_URI` in `.env` with your Atlas connection string including the database name (e.g., `secure_connect`).

### Step 4: Start the Server

```bat
npm start
```

Expected console output:
```text
Connected to MongoDB database: secure_connect
Server is running on http://localhost:5000
```

### Step 5 (Optional): Create an Initial Admin Account (Development Only)

For security, users cannot register as `"admin"` via `/api/auth/signup`. To test `GET /api/admin/dashboard`, run the development-only seed script from a terminal:

```bat
node scripts/createAdmin.js adminuser admin@example.com Admin@123
```

---

## 7. API Endpoints Overview

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | API health check |
| `POST` | `/api/auth/signup` | Public | Register a new user (`role: "user"`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/api/notes` | Protected (JWT) | Get all notes owned by logged-in user |
| `POST` | `/api/notes` | Protected (JWT) | Create a new note |
| `GET` | `/api/notes/:id` | Protected (JWT, Owner) | Get one note by ID |
| `PUT` | `/api/notes/:id` | Protected (JWT, Owner) | Update a note by ID |
| `DELETE` | `/api/notes/:id` | Protected (JWT, Owner) | Delete a note by ID |
| `GET` | `/api/admin/dashboard` | Protected (JWT, Admin) | Admin-only dashboard stats |

---

## 8. How JWT Authentication Works

1. When a user logs in via `POST /api/auth/login`, the server verifies the password against the stored `bcrypt` hash.
2. `utils/generateToken.js` signs a token containing `{ id, username, email, role }` using `process.env.JWT_SECRET` and `JWT_EXPIRES_IN`.
3. For protected routes, the client sends the header:
   ```text
   Authorization: Bearer <YOUR_JWT_TOKEN>
   ```
4. `middleware/authMiddleware.js` verifies the signature with `jwt.verify()`. If valid, it attaches `req.user` and passes control to the route handler; otherwise it returns `401 Unauthorized`.
5. For admin routes, `middleware/roleMiddleware.js` checks `req.user.role === "admin"` and returns `403 Forbidden` for normal users.

---

## 9. How EventEmitter Works

In `events/eventEmitter.js`, a single shared `EventEmitter` instance (`appEvents`) registers listeners for:
- `userRegistered`
- `userLoggedIn`
- `noteCreated`
- `noteUpdated`
- `noteDeleted`
- `chatMessageSent`

Controllers and `sockets/chatSocket.js` call `appEvents.emit(...)` after an action succeeds. The listeners in `events/eventEmitter.js` handle logging to the server console, keeping side effects cleanly separated from business logic.

---

## 10. Socket.IO Real-Time Chat Testing

1. Start the server (`npm start`).
2. Obtain a valid JWT token by logging in via `POST /api/auth/login`.
3. Open **Postman** -> **New** -> **Socket.IO** (or use a Socket.IO client script):
   - **URL:** `http://localhost:5000`
   - **Auth / Headers:** Add header `Authorization: Bearer <YOUR_JWT_TOKEN>` (or pass `{ auth: { token: "<YOUR_JWT_TOKEN>" } }` in a JS client).
   - **Listen to event:** `receiveMessage` and `socketError`.
   - **Connect:** Verify server logs `[SOCKET] User connected: student (Socket ID: ...)`.
   - **Emit event `joinRoom`:** Send `"general"`.
   - **Emit event `sendMessage`:** Send JSON:
     ```json
     {
       "room": "general",
       "message": "Hello everyone from Socket.IO!"
     }
     ```
   - Observe the `receiveMessage` broadcast in the client and `[EVENT ...] chatMessageSent` in the server console.

*(See [result/api_testing_guide.md](./result/api_testing_guide.md) for complete Postman testing steps and [result/sample_requests.json](./result/sample_requests.json) / [result/sample_responses.json](./result/sample_responses.json) for sample payloads.)*
