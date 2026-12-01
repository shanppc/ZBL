# ZBL — Zeeshan Bank Limited

**A simulated digital banking system built to support and test Raahva Pay's PKR on/off-ramp workflows.**

ZBL is a banking backend and customer-facing web application developed as part of the Raahva Pay ecosystem. It simulates essential banking operations, including customer registration, account management, money transfers, deposits, payouts, and transaction history.

> **Disclaimer:** ZBL is strictly a testing and simulation environment for Raahva Pay. It is not a real bank. PKR balances and transactions have no real monetary value.

---

## Live Applications

| Service | URL |
|---|---|
| ZBL Customer Portal | https://zbl-two.vercel.app |
| ZBL Backend API | https://zbl.onrender.com |
| Raahva Pay | https://raahvapay.com |

## System Architecture

ZBL has two main components: a customer-facing frontend and a backend API backed by PostgreSQL.

It also provides internal banking operations for the Raahva Pay backend.

```mermaid
flowchart TD
    Customer([Customer])

    subgraph ZBL["ZBL — Simulated Banking System"]
        Frontend["Next.js Customer Portal"]
        Backend["Node.js / Express API"]
        Auth["JWT Authentication<br/>HTTP-only Cookie"]
        Database[("PostgreSQL<br/>Neon")]
        Ledger["Banking & Ledger Services"]
    end

    subgraph Raahva["Raahva Pay"]
        RPFrontend["Raahva Pay Application"]
        RPBackend["Raahva Pay Backend"]
    end

    Customer --> Frontend
    Frontend -->|"HTTPS API Requests<br/>Cookie Authentication"| Backend
    Backend --> Auth
    Backend --> Ledger
    Ledger --> Database

    RPFrontend --> RPBackend
    RPBackend -->|"Internal API<br/>API Key Authentication"| Backend

    Backend -.->|"Deposit & Off-ramp<br/>Payout Operations"| Database
```

### How It Works

**Customer banking operations**
- Customers register and log in through the ZBL frontend.
- The frontend communicates with the ZBL backend through REST APIs.
- Authentication is handled using an HTTP-only JWT cookie.
- Customers can view their accounts, check balances, review transactions, and transfer money.

**Raahva Pay integration**
- Raahva Pay's backend communicates with ZBL's internal APIs.
- Internal deposit and off-ramp payout operations are protected using API key authentication.
- The internal API key is never exposed to the browser.

---

## Features

### Customer Banking
- Customer registration and login.
- Automatic bank account creation during registration.
- Authenticated customer profile.
- Account balance and account information.
- Account ownership verification.
- Account-to-account money transfers.
- Transaction history.

### Banking Backend
- RESTful API architecture.
- PostgreSQL database.
- Prisma ORM.
- Database transactions for financial operations.
- Row-level locking to protect concurrent transfers.
- Transaction reference-based idempotency.
- Debit and credit ledger entries.
- Internal deposit and off-ramp payout operations.
- API key authentication for internal operations.

### Security
- Password hashing with bcrypt.
- JWT-based customer authentication.
- HTTP-only authentication cookies.
- Protected customer and account routes.
- Server-side account ownership verification.
- Internal API key protection.
- Input validation and error handling.

---

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | Next.js, React, JavaScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| API Testing | Postman |
| Backend Testing | Node.js built-in test runner |
| Database Hosting | Neon |
| Backend Hosting | Render |
| Frontend Hosting | Vercel |

---

## Project Structure

```text
ZBL/
│
├── backend/
│   ├── prisma/
│   │   └── migrations/
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── errors/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── tests/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── API_DOCUMENTATION.md
│   ├── package.json
│   └── prisma.config.js
│
├── frontend/
│   ├── src/
│   │   └── app/
│   └── package.json
│
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js
- PostgreSQL database
- npm

### 1. Clone the Repository

```bash
git clone https://github.com/shanppc/zbl
cd ZBL
```

### 2. Setup the Backend

```bash
cd backend
npm i
```

Configure your environment variables using the backend `.env.example` file.

The backend requires database connection details, JWT configuration, and an internal API key.

Apply database migrations:

```bash
npx prisma migrate deploy
```

Start the backend:

```bash
npm run dev
```

The backend will run on the configured port.

### 3. Setup the Frontend

Open another terminal:

```bash
cd frontend
npm ci
```

Configure the frontend environment variables using its environment example, including the backend API URL.

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## API Documentation

The backend API documentation is available at:

[`backend/API_DOCUMENTATION.md`](API_DOCUMENTATION.md)

It describes the customer, account, transfer, deposit, and off-ramp payout APIs, including their authentication requirements.

---

## Important Security Notes

- Never commit `.env` files or secrets to Git.
- Never expose `JWT_SECRET` or `ZBL_INTERNAL_API_KEY` in frontend code.
- Customer authentication uses HTTP-only cookies; JWTs must not be stored in browser storage.
- Internal deposit and payout endpoints must only be accessed by authorized backend services.
- Account ownership and transfer authorization must always be verified by the backend.
- Financial amounts should be handled using decimal-safe representations.

---

## Project Purpose

ZBL was developed as a supporting banking simulation for **Raahva Pay**, a payment application exploring PKR on/off-ramp workflows using USDC.

It provides a controlled banking environment where customer accounts, PKR balances, deposits, payouts, and transfers can be tested without involving real bank accounts or real PKR.

---

## License

This project is developed for educational, development, and testing purposes as part of the Raahva Pay ecosystem.