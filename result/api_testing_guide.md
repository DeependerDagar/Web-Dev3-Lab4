# API & Socket.IO Testing Guide (Postman)

Follow these step-by-step instructions to test every module of **Lab 4 – Secure Connect and Communication Platform** and capture real screenshots for your practical submission.

**Base URL:** `http://localhost:5000`

---

## Prerequisites

1. MongoDB is running locally (`mongodb://127.0.0.1:27017/secure_connect`) or via Atlas.
2. `.env` is created from `.env.example`.
3. The server is running via `npm start`.
4. **Postman** is open.

---

## Test 1: Successful User Signup (`201 Created`)

- **Method:** `POST`
- **URL:** `http://localhost:5000/api/auth/signup`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
  ```json
  {
    "username": "student",
    "email": "student@example.com",
    "password": "123456"
  }
  ```
- **Expected Status:** `201 Created`
- **Expected Server Console (EventEmitter):**
  `[EVENT ...] userRegistered -> User "student" (student@example.com) registered with role "user".`

---

## Test 2: Duplicate Email Signup (`409 Conflict`)

- **Method:** `POST`
- **URL:** `http://localhost:5000/api/auth/signup`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):** Same payload as Test 1.
- **Expected Status:** `409 Conflict`
- **Expected Response:** `{ "message": "An account with this email already exists." }`

---

## Test 3: Privilege Escalation Prevention on Signup (`403 Forbidden`)

- **Method:** `POST`
- **URL:** `http://localhost:5000/api/auth/signup`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
  ```json
  {
    "username": "hacker",
    "email": "hacker@example.com",
    "password": "123456",
    "role": "admin"
  }
  ```
- **Expected Status:** `403 Forbidden`
- **Expected Response:** `{ "message": "Forbidden. You cannot assign yourself an admin role." }`

---

## Test 4: Successful User Login (`200 OK`)

- **Method:** `POST`
- **URL:** `http://localhost:5000/api/auth/login`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
  ```json
  {
    "email": "student@example.com",
    "password": "123456"
  }
  ```
- **Expected Status:** `200 OK`
- **Action:** Copy the `"token"` value from the response JSON; you will use it as `<USER_TOKEN>` below.
- **Expected Server Console (EventEmitter):**
  `[EVENT ...] userLoggedIn -> User "student" (student@example.com) logged in.`

---

## Test 5: Login with Incorrect Password (`401 Unauthorized`)

- **Method:** `POST`
- **URL:** `http://localhost:5000/api/auth/login`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
  ```json
  {
    "email": "student@example.com",
    "password": "wrongpassword"
  }
  ```
- **Expected Status:** `401 Unauthorized`
- **Expected Response:** `{ "message": "Invalid email or password." }`

---

## Test 6: Access Protected Notes Without Token (`401 Unauthorized`)

- **Method:** `GET`
- **URL:** `http://localhost:5000/api/notes`
- **Headers:** *(Do NOT include `Authorization`)*
- **Expected Status:** `401 Unauthorized`
- **Expected Response:** `{ "message": "Access denied. No token provided." }`

---

## Test 7: Create a Note with Valid Token (`201 Created`)

- **Method:** `POST`
- **URL:** `http://localhost:5000/api/notes`
- **Headers:**
  - `Content-Type: application/json`
  - `Authorization: Bearer <USER_TOKEN>`
- **Body (raw JSON):**
  ```json
  {
    "title": "My First Note",
    "content": "This is my first note of web development."
  }
  ```
- **Expected Status:** `201 Created`
- **Action:** Copy `note.id` as `<NOTE_ID>`.
- **Expected Server Console (EventEmitter):**
  `[EVENT ...] noteCreated -> Note "My First Note" (ID: <NOTE_ID>) created by user <USER_ID>.`

---

## Test 8: Retrieve All Notes for Logged-In User (`200 OK`)

- **Method:** `GET`
- **URL:** `http://localhost:5000/api/notes`
- **Headers:** `Authorization: Bearer <USER_TOKEN>`
- **Expected Status:** `200 OK`

---

## Test 9: Retrieve Single Note by ID (`200 OK`)

- **Method:** `GET`
- **URL:** `http://localhost:5000/api/notes/<NOTE_ID>`
- **Headers:** `Authorization: Bearer <USER_TOKEN>`
- **Expected Status:** `200 OK`

---

## Test 10: Update a Note (`200 OK`)

- **Method:** `PUT`
- **URL:** `http://localhost:5000/api/notes/<NOTE_ID>`
- **Headers:**
  - `Content-Type: application/json`
  - `Authorization: Bearer <USER_TOKEN>`
- **Body (raw JSON):**
  ```json
  {
    "title": "Updated Lab 4 Note",
    "content": "Updated content with verified JWT protection."
  }
  ```
- **Expected Status:** `200 OK`
- **Expected Server Console (EventEmitter):**
  `[EVENT ...] noteUpdated -> Note (ID: <NOTE_ID>) updated by user <USER_ID>.`

---

## Test 11: Ownership Restriction Check (`403 Forbidden`)

1. Register and log in as a second user (`student2@example.com`) to get `<USER2_TOKEN>`.
2. Send `GET http://localhost:5000/api/notes/<NOTE_ID>` (or `PUT` / `DELETE`) using `Authorization: Bearer <USER2_TOKEN>`.
3. **Expected Status:** `403 Forbidden`
4. **Expected Response:** `{ "message": "Forbidden. You do not have access to this note." }`

---

## Test 12: Delete a Note (`200 OK`)

- **Method:** `DELETE`
- **URL:** `http://localhost:5000/api/notes/<NOTE_ID>`
- **Headers:** `Authorization: Bearer <USER_TOKEN>`
- **Expected Status:** `200 OK`
- **Expected Server Console (EventEmitter):**
  `[EVENT ...] noteDeleted -> Note (ID: <NOTE_ID>) deleted by user <USER_ID>.`

---

## Test 13: Unauthorized Role Access on Admin Route (`403 Forbidden`)

- **Method:** `GET`
- **URL:** `http://localhost:5000/api/admin/dashboard`
- **Headers:** `Authorization: Bearer <USER_TOKEN>` *(normal `"user"` token)*
- **Expected Status:** `403 Forbidden`
- **Expected Response:** `{ "message": "Forbidden. You do not have permission to access this resource." }`

---

## Test 14: Admin-Only Route Access (`200 OK`)

1. Create an admin account using the development script:
   ```bat
   node scripts/createAdmin.js adminuser admin@example.com Admin@123
   ```
2. Log in via `POST http://localhost:5000/api/auth/login` with `admin@example.com` and `Admin@123` to get `<ADMIN_TOKEN>`.
3. Send:
   - **Method:** `GET`
   - **URL:** `http://localhost:5000/api/admin/dashboard`
   - **Headers:** `Authorization: Bearer <ADMIN_TOKEN>`
4. **Expected Status:** `200 OK`

---

## Test 15: Real-Time Socket.IO Communication

### A. Unauthorized Socket Rejection
1. In Postman, click **New** -> **Socket.IO**.
2. Enter URL `http://localhost:5000` without any `Authorization` header.
3. Click **Connect**.
4. **Expected Result:** Connection is rejected with `Unauthorized: No token provided.`

### B. Authenticated Room Chat
1. In the Postman Socket.IO tab, open **Headers** and add:
   - Key: `Authorization`
   - Value: `Bearer <USER_TOKEN>`
2. Under **Events** (listen list), add `receiveMessage` and `socketError`, and toggle them **ON**.
3. Click **Connect**.
   - **Server Console:** `[SOCKET] User connected: student (Socket ID: ...)`
4. In the **Message** box, set Event Name to `joinRoom`, Payload type `Text`, and body `general`, then click **Send**.
   - **Server Console:** `[SOCKET] student joined room "general"`
   - **Client Event Log:** Receives `receiveMessage` system notification.
5. Set Event Name to `sendMessage`, Payload type `JSON`, and body:
   ```json
   {
     "room": "general",
     "message": "Hello everyone from Socket.IO!"
   }
   ```
   Click **Send**.
   - **Client Event Log:** Receives `receiveMessage` with `username`, `room`, `message`, and `timestamp`.
   - **Server Console (EventEmitter):** `[EVENT ...] chatMessageSent -> [general] student: "Hello everyone from Socket.IO!"`
6. Click **Disconnect**.
   - **Server Console:** `[SOCKET] User disconnected: student (...)`

---

## How to Capture Real Screenshots for Submission

Never submit fabricated screenshots. After running the tests above on your machine:
1. Press `Win + Shift + S` on Windows to capture:
   - Postman `POST /api/auth/signup` (`201 Created`) and `POST /api/auth/login` (`200 OK`).
   - Postman `GET /api/notes` without token (`401 Unauthorized`) and with token (`200 OK`).
   - Postman `POST /api/notes`, `PUT /api/notes/:id`, `DELETE /api/notes/:id`.
   - Postman `GET /api/admin/dashboard` returning `403 Forbidden` for normal user and `200 OK` for admin.
   - Postman Socket.IO tab showing `receiveMessage` event messages.
   - VS Code terminal showing MongoDB connection, `[SOCKET]` connection/disconnection logs, and `[EVENT ...]` `EventEmitter` logs.
2. Save the PNG screenshots inside this `result/` folder before submitting your lab report.
