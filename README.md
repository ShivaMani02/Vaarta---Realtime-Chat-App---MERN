# Vaarta - Real-Time MERN Messaging Platform

A complete, production-quality, real-time messaging web application built with the MERN stack. Designed with a sleek, high-contrast dark-themed UI that feels modern and premium.

## Features

- **Real-Time Synergy**: Instant one-to-one and group chats using Socket.io.
- **Verified Access**: Mandatory Email OTP verification for every new account.
- **Shiny Dark UI**: High-contrast theme with Cyan and Violet accents and smooth animations.
- **Micro-Status Stories**: A interactive 24-hour broadcast status feature for short updates.
- **Advanced Controls**: Soft delete messages, pin important conversations, and track delivery status.
- **Multi-Identifier Login**: Support for logging in via both email and mobile numbers.
- **Responsive Experience**: Fully optimized for mobile, tablet, and desktop viewports.

## Architecture Diagram

```mermaid
graph TD
    Client[React + Vite Frontend] <--> API[Axios Calls]
    Client <--> Socket[Socket.io Client]
    
    API --> Express[Node/Express Server]
    Socket --> ServerSocket[Express socket server]
    
    Express --> DB[(MongoDB Atlas)]
    ServerSocket --> DB
```

## Installation

### 1. Clone & Setup
Install dependencies in both client and server directories:

```bash
cd server
npm install

cd ../client
npm install
```

### 2. Environment Variables

Create `.env` inside `/server`:

```
PORT=5000
MONGODB_URI=<your-mongodb-connection-string>
JWT_SECRET=supersecretvaartaappkey12345
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=<your-smtp-email>
SMTP_PASSWORD=<your-smtp-password>
```

Create `.env` inside `/client`:
```
VITE_API_URL=http://localhost:5000/api
```

### 3. Database Seeding (Optional)

You can seed the database with demo users and conversations for testing:

```bash
cd server
node scripts/seed.js
```

### 4. Running the Application

Open 2 terminal tabs:

**Terminal 1 (Backend):**
```bash
cd server
npm start
```

**Terminal 2 (Frontend):**
```bash
cd client
npm run dev
```

Navigate to `http://localhost:5173` in your browser.

## Tech Stack
- MongoDB, Express.js, React, Node.js
- Socket.io for Real-Time Syncing
- JWT Authentication via HttpOnly cookies
- Bootstrap 5 & Vanilla CSS styling
