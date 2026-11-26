# ZBL — API Documentation

ZBL(Zeeshan Bank Limited) is a simulated banking backend used by Raahva Pay for internal PKR banking operations.

This document describes the API contracts, authentication requirements, and integration details for frontend developers and backend services.

## 1. Base URL

```text
http://localhost:<PORT>
```

Replace the URL with the deployed ZBL server URL in production.

All request and response bodies use JSON.

---

## 2. Authentication

ZBL uses two separate authentication mechanisms.

### Customer authentication

Customer authentication uses JWT stored in an HTTP-only cookie.

- Login generates a JWT.
- Cookie name: `token`
- Token expiration: 15 minutes.
- Cookie is HTTP-only.
- `secure` is enabled in production.
- `sameSite` is set to `strict`.

The browser should retain and send the cookie with authenticated requests. Frontend applications must use credentialed requests when communicating across origins, with compatible server-side CORS and cookie configuration.

Protected customer endpoints require a valid customer session.

### Internal service authentication

Internal APIs use an API key.

Required header:

```text
Authorization: Bearer <ZBL_INTERNAL_API_KEY>
```

This key is intended for trusted backend-to-backend communication, particularly between Raahva Pay and ZBL.

**Never expose this API key in frontend code.**

---

## 3. Customer APIs

### 3.1 Register customer

`POST /api/customers/signup`

Creates a new customer and automatically creates their first bank account.

Authentication: Public.

Required fields:

| Field | Type | Description |
|---|---|---|
| `fullName` | String | Customer's full name |
| `email` | String | Unique email address |
| `password` | String | Minimum 8 characters |

Successful response: `201 Created`

Returns:
- Customer information (`id`, `fullName`, `email`).
- Newly created bank account (`id`, `accountNumber`).

The password is hashed before storage and is never returned.

Important errors:
- `400` — Invalid or missing input.
- `409` — Email already registered.
- `500` — Internal server error.

### 3.2 Customer login

`POST /api/customers/login`

Authenticates a customer and sets the JWT cookie.

Authentication: Public.

Required fields:

| Field | Type | Description |
|---|---|---|
| `email` | String | Registered email |
| `password` | String | Customer password |

Successful response: `200 OK`

Returns customer information:
- `id`
- `name`
- `email`
- `role`

Also sets the HTTP-only `token` cookie.

Important errors:
- `400` — Invalid input.
- `401` — Invalid email or password.
- `500` — Internal server error.


---

## 4. Account APIs

All account endpoints require customer JWT authentication.

### 4.1 Get account details

`GET /api/accounts/:accountNumber`

Returns account details if the account belongs to the authenticated customer.

Path parameter:

| Parameter | Description |
|---|---|
| `accountNumber` | 10-digit bank account number |

Successful response: `200 OK`

Returns:
- Account ID
- Account number
- Balance
- Active status
- Customer ID
- Creation date

Important errors:
- `401` — Authentication required.
- `404` — Account does not exist or does not belong to the authenticated customer.
- `500` — Internal server error.

### 4.2 Get account transaction history

`GET /api/accounts/:accountNumber/transactions`

Returns transactions associated with the specified account.

Path parameter:

| Parameter | Description |
|---|---|
| `accountNumber` | 10-digit bank account number |

Successful response: `200 OK`

Each transaction includes:

| Field | Description |
|---|---|
| `reference` | Unique transaction reference |
| `type` | Transaction type |
| `amount` | Transaction amount |
| `status` | Transaction status |
| `senderAccountNumber` | Source account number |
| `receiverAccountNumber` | Destination account number |
| `transactionDate` | Transaction creation date |

Transactions are returned newest first.

Important errors:
- `400` — Invalid account number.
- `401` — Authentication required.
- `404` — Account not found or not owned by the customer.
- `500` — Internal server error.

---

## 5. Transfer API

### 5.1 Create bank transfer

`POST /api/transfer`

Transfers funds between two active ZBL accounts.

Authentication: Customer JWT cookie.

Required fields:

| Field | Type | Description |
|---|---|---|
| `senderAccountNumber` | String | Authenticated customer's 10-digit account number |
| `receiverAccountNumber` | String | Recipient's 10-digit account number |
| `amount` | String | Positive amount with up to 2 decimal places |
| `reference` | String | Unique transaction reference |

The sender account must belong to the authenticated customer. The backend obtains customer identity from the verified JWT, not from the request body.

The receiver may belong to another customer.

Successful response: `201 Created`

Returns:
- Transaction information.
- Updated sender account number and balance.
- Updated receiver account number and balance.

Important errors:
- `400` — Invalid account number, amount, or same sender and receiver.
- `401` — Authentication required.
- `403` — Account inactive.
- `404` — Account not found or sender account not owned by the customer.
- `409` — Insufficient balance or reference reused for a different request.
- `500` — Internal server error.

### Idempotency

The `reference` field is unique.

When the same reference is submitted again with the same transaction details, ZBL returns the original transaction rather than performing the transfer again.

Reusing a reference for a different transaction returns `409 Conflict`.

---

## 6. Internal APIs — Raahva Pay Integration

These endpoints are designed for backend-to-backend communication.

They must never be called directly from a browser or frontend application.

Both endpoints require:

```text
Authorization: Bearer <ZBL_INTERNAL_API_KEY>
```

### 6.1 Deposit settlement

`POST /api/v1/deposits`

Credits a customer's ZBL account using the configured ZBL settlement account as the source.

Used by Raahva Pay when settling an external deposit into a customer's simulated bank account.

Required fields:

| Field | Type | Description |
|---|---|---|
| `accountNumber` | String | Customer's ZBL account number |
| `amount` | String | Positive amount with up to 2 decimal places |
| `reference` | String | Unique transaction reference |

Successful response: `201 Created`

Returns:
- `transaction`
- `settlementAccount`
- `customerAccount`

Account objects include `accountNumber` and `balance`.

The transaction type is `DEPOSIT`.

Important errors:
- `400` — Invalid input or invalid account relationship.
- `401` — Missing or invalid API key.
- `403` — Account inactive.
- `404` — Account not found.
- `409` — Reference reused for a different transaction.
- `500` — Internal server or configuration error.

### 6.2 Off-ramp payout

`POST /api/v1/payouts/off-ramp`

Transfers PKR from the configured Raahva Pay business account to a customer's ZBL account.

Used when Raahva Pay completes an off-ramp operation and needs to pay the customer through the simulated banking system.

Required fields:

| Field | Type | Description |
|---|---|---|
| `accountNumber` | String | Customer's ZBL account number |
| `amount` | String | Positive amount with up to 2 decimal places |
| `reference` | String | Unique transaction reference |

Successful response: `201 Created`

Returns:
- `transaction`
- `raahvaPayAccount`
- `customerAccount`

Account objects include `accountNumber` and `balance`.

The transaction type is `PAYOUT`.

Important errors:
- `400` — Invalid input or invalid account relationship.
- `401` — Missing or invalid API key.
- `403` — Account inactive.
- `404` — Account not found.
- `409` — Insufficient business account balance or reference reused for a different transaction.
- `500` — Internal server or configuration error.

### Internal API idempotency

Deposit and payout operations support sequential idempotency.

- Same reference and matching transaction details: returns the original transaction without repeating balance or ledger changes.
- Same reference with different transaction details: returns `409 Conflict`.

---

## 7. Transaction and Account Rules

### Account rules

- Customer signup automatically creates the first account.
- Account numbers contain 10 digits.
- Customers can only access their own account information and transaction history.
- Account balances are stored using PostgreSQL Decimal values.

### Transaction types

| Type | Description |
|---|---|
| `TRANSFER` | Customer-to-customer bank transfer |
| `DEPOSIT` | External funding settlement into a customer account |
| `PAYOUT` | Raahva Pay business account payout to a customer |

### Transaction statuses

| Status | Description |
|---|---|
| `PENDING` | Transaction awaiting completion |
| `COMPLETED` | Transaction completed successfully |
| `FAILED` | Transaction failed |

### Ledger

Every completed transaction produces two ledger entries:

- `DEBIT` — Amount deducted from the source account.
- `CREDIT` — Amount credited to the destination account.

Balance changes, transaction creation, and ledger entries are handled atomically.

---

## 8. Environment Configuration

The following environment variables are required by the application and its integrations.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection configuration |
| `JWT_SECRET` | Secret used to sign and verify customer JWTs |
| `ZBL_INTERNAL_API_KEY` | Secret used to authenticate internal service requests |
| `ZBL_SETTLEMENT_ACCOUNT` | ZBL settlement account used for deposits |
| `RAAHVA_PAY_ACCOUNT` | Raahva Pay business account used for off-ramp payouts |
| `NODE_ENV` | Application environment, such as development or production |

Keep all secrets in environment variables. Never commit `.env` to Git or expose internal credentials to frontend applications.

---

## 9. Integration Notes for Frontend Developers

1. Customer signup and login are public endpoints.
2. Login establishes the customer session through an HTTP-only cookie.
3. Use the authenticated profile endpoint to verify the current customer session.
4. Do not store or access the JWT directly in frontend JavaScript.
5. Use the authenticated customer's account information for transfer operations.
6. Never trust a sender account number as proof of ownership; ZBL verifies ownership server-side.
7. Display balances and transaction amounts using decimal-safe formatting.
8. Handle `401`, `403`, `404`, and `409` responses appropriately.
9. Never expose `ZBL_INTERNAL_API_KEY`, `JWT_SECRET`, or other backend secrets in frontend code.

---

## 10. Integration Notes for Backend Developers

1. Internal deposit and payout requests must include the ZBL API key.
2. Keep the API key exclusively on the server.
3. Use unique transaction references for all financial operations.
4. Retry requests using the same reference when handling uncertain network outcomes.
5. Do not assume that a network timeout means a transaction failed; check the transaction outcome before initiating a new operation with a different reference.
6. Treat ZBL as the authority for its own account balances and transaction records.

---

**End of documentation**