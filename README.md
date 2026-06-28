# 📚 Library Management App

A RESTful backend API for managing a library system — built with **Node.js**, **Express**, and **MongoDB**. Supports user authentication with role-based access (Admin / Member), and full CRUD operations for books and users.

---

## 🗂️ Table of Contents

- [Project Setup](#project-setup)
- [Installation Steps](#installation-steps)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [How to Run the Project](#how-to-run-the-project)
- [API Documentation](#api-documentation)

---

## Project Setup

**Tech Stack:**

| Layer       | Technology              |
|-------------|-------------------------|
| Runtime     | Node.js                 |
| Framework   | Express.js              |
| Database    | MongoDB (via Mongoose)  |
| Auth        | bcrypt + JWT            |
| Dev Tool    | nodemon                 |
| Env Config  | dotenv                  |
| CORS        | cors                    |

**Project Structure:**

```
Library-Management-App/
├── config/
│   └── dbconnection.js    
├── controllers/
│   ├── authController.js
│   └── bookController.js
├── middleware/
│   └── authMiddleware.js   
├── models/
│   ├── User.js
│   └── Book.js
├── routes/
│   ├── authRoutes.js
│   └── bookRoutes.js
├── .env                    
├── .env.example
├── .gitignore
├── package.json
└── server.js              
```

---

## Installation Steps

**Prerequisites:**
- [Node.js](https://nodejs.org/) v16 or higher
- [MongoDB](https://www.mongodb.com/) (local instance or MongoDB Atlas)
- npm (bundled with Node.js)

**Steps:**

```bash
# 1. Clone the repository
git clone https://github.com/MohdZaheen123/Library-Management-App.git

# 2. Navigate into the project directory
cd Library-Management-App

# 3. Install dependencies
npm install
```

---

## Environment Variables

Create a `.env` file in the root of the project. Use `.env.example` as a reference:

```bash
cp .env.example .env
```

Then fill in your values:

```env
# Server
PORT=5000

# MongoDB
MONGO_URI=mongodb://localhost:27017/library_db
# Or for Atlas connection string

# Authentication
JWT_SECRET=your_super_secret_jwt_key
REFRESH_SECRET=your_refresh_token_key

```

| Variable        | Description                                      | Example                        |
|-----------------|--------------------------------------------------|--------------------------------|
| `PORT`          | Port the server runs on                          | `3000`                         |
| `MONGO_URI`     | MongoDB connection string                        | `mongodb://localhost:27017/...`|
| `JWT_SECRET`    | Secret key used to sign JWT tokens               | `mysecretkey123`               |
| `REFRESH_SECRET`| Secret key used to sign refresh JWT tokens                       | `myanothersecretkey`                           |


> ⚠️ Never commit your `.env` file. Make sure it's listed in `.gitignore`.

---

## Database Setup

This project uses **MongoDB**. No manual schema migration is needed — Mongoose handles collection creation automatically on first run.

**Option A — Local MongoDB:**

1. Install and start MongoDB:
2. Set `MONGO_URI=mongodb://localhost:27017/library_db` in your `.env`.

**Option B — MongoDB Atlas (Cloud):**

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Whitelist your IP address.
3. Create a database user and copy the connection string.
4. Add connection string to .env

---

## How to Run the Project

**Development (with auto-restart via nodemon):**

```bash
npm run dev
```

The server will start at `http://localhost:3000` (or the port set in `.env`).

You should see:
```
Server running on port 3000
MongoDB connected successfully
```

---

## API Documentation

Base URL: `http://localhost:3000/api`

All protected routes require a Bearer token in the `Authorization` header:
```
Authorization: <your_jwt_token>
```
---
## Api Routes 

### Auth Routes
| Routes                       | Method | Usage                        |
|------------------------------|--------|------------------------------|
| /api/auth/register           | POST   | To register a new user       |
| /api/auth/login              | POST   | To login a user              |
| /api/auth/get_access_token   | POST   | To refresh the access token  |
| /api/auth/logout             | GET    | To logout a user             |

### Routes Accessible To All Authenticated Users

| Routes                  | Method | Usage                                  |
|-------------------------|--------|----------------------------------------|
| /api/books/             | GET    | To retrieve all books                  |
| /api/books/:id          | GET    | To retrieve details of a specific book |
| /api/books/:id/borrow   | POST   | To borrow a specific book              |
| /api/books/:id/return   | POST   | To return a specific book              |
| /api/members/me/books   | GET    | To retrieve all books borrowed by user |

### Routes Accessible To Admin Users Only
| Routes            | Method | Usage                      |
|-------------------|--------|----------------------------|
| /api/books/       | POST   | To add a new book          |
| /api/books/:id    | PUT    | To update a specific book  |
| /api/books/:id    | DELETE | To delete a specific book  |
| /api/members/     | GET    | To retrieve all members    |
| /api/members/:id  | DELETE | To delete a specific member|
---

### 🔐 Auth Routes

#### Register a new user
```
POST /api/auth/register
```
**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "member"
}
```
**Response:** `201 Created`
```json
{
  "message": "User registered successfully"
}
```

---

#### Login
```
POST /api/auth/login
```
**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "id":"....",
  "name":"user name",
  "email":"...@gmail.com",
  "accessToken":"<jwt_token>",
  "refreshToken":"<jwt_token>"
}
```

---

### 🔄 Refresh Access Token

```
POST /auth/get_access_token
```

Rotates both tokens — verifies the provided refresh token, invalidates it, and issues a brand new access + refresh token pair. This implements **refresh token rotation**, so each refresh token can only be used once.

---

#### Request

**Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```


#### Responses

**`200 OK` — New token pair issued**
```json
{
  "accessToken": "<new_jwt_access_token>",
  "refreshToken": "<new_jwt_refresh_token>"
}
```

| Field          | Type     | Description                              |
|----------------|----------|------------------------------------------|
| `accessToken`  | `string` | Valid for **1 hour**, used on API calls  |
| `refreshToken` | `string` | Valid for **1 week**, used to rotate tokens |

---

**`401 Unauthorized` — Refresh token missing**
```json
{ "message": "Refresh token not found" }
```
Returned when the `refreshToken` field is absent from the request body.

---

**`401 Unauthorized` — Refresh token invalid or expired**
```json
{ "message": "Refresh token invalid or expired" }
```
Returned in three cases:
- Token doesn't exist in the database (already used or never issued)
- Token signature is invalid (`JsonWebTokenError`)
- Token has expired (`TokenExpiredError`)

---


### 📖 Book Routes

#### Get all books
```
GET /api/books
```
**Auth:** Required  
**Response:** `200 OK` — Array of book objects

---

#### Get a single book
```
GET /api/books/:id
```
**Auth:** Required  
**Response:** `200 OK` — Book object

---

#### Add a new book
```
POST /api/books
```
**Auth:** Required (Admin only)  
**Body:**
```json
{
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "isbn": "9780743273565",
  "category": "Fiction",
  "quantity": 5,
  "availableQuantity":5
}
```
**Response:** `201 Created`

---

#### Update a book
```
PUT /api/books/:id
```
**Auth:** Required (Admin only)  
**Body:** Any fields to update  
**Response:** `200 OK`

---

#### Delete a book
```
DELETE /api/books/:id
```
**Auth:** Required (Admin only)  
**Response:** `200 OK`

---

### HTTP Status Codes

| Code  | Meaning                   |
|-------|---------------------------|
| `200` | OK                        |
| `201` | Created                   |
| `400` | Bad Request               |
| `401` | Unauthorized              |
| `403` | Forbidden                 |
| `404` | Not Found                 |
| `500` | Internal Server Error     |

---
