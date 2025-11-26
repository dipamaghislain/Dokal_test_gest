# Banking System API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
Currently no authentication required (demo purposes only).

---

## Clients Endpoints

### Get All Clients
Returns a list of all clients in the system.

**Endpoint:** `GET /clients`

**Response:**
```json
[
  {
    "id": "1234567890",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+226 70 00 00 00",
    "createdAt": "2025-11-25T10:00:00.000Z"
  }
]
```

**Status Codes:**
- `200 OK` - Success
- `500 Internal Server Error` - Server error

---

### Create Client
Creates a new client in the system.

**Endpoint:** `POST /clients`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+226 70 00 00 00"
}
```

**Required Fields:**
- `name` (string) - Client's full name
- `email` (string) - Valid email address

**Optional Fields:**
- `phone` (string) - Contact phone number

**Response:**
```json
{
  "id": "1234567890",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+226 70 00 00 00",
  "createdAt": "2025-11-25T10:00:00.000Z"
}
```

**Status Codes:**
- `201 Created` - Client created successfully
- `400 Bad Request` - Missing required fields or invalid data
- `500 Internal Server Error` - Server error

---

## Accounts Endpoints

### Get All Accounts
Returns all accounts or accounts filtered by client.

**Endpoint:** `GET /accounts`

**Query Parameters:**
- `clientId` (optional) - Filter accounts by client ID

**Examples:**
```
GET /accounts
GET /accounts?clientId=1234567890
```

**Response:**
```json
[
  {
    "id": "9876543210",
    "clientId": "1234567890",
    "accountType": "checking",
    "balance": 50000,
    "createdAt": "2025-11-25T10:30:00.000Z"
  }
]
```

**Status Codes:**
- `200 OK` - Success
- `500 Internal Server Error` - Server error

---

### Create Account
Creates a new account for a client.

**Endpoint:** `POST /accounts`

**Request Body:**
```json
{
  "clientId": "1234567890",
  "accountType": "checking"
}
```

**Required Fields:**
- `clientId` (string) - ID of the client owning the account
- `accountType` (string) - Type of account (checking, savings, business)

**Response:**
```json
{
  "id": "9876543210",
  "clientId": "1234567890",
  "accountType": "checking",
  "balance": 0,
  "createdAt": "2025-11-25T10:30:00.000Z"
}
```

**Status Codes:**
- `201 Created` - Account created successfully
- `400 Bad Request` - Missing required fields
- `404 Not Found` - Client not found
- `500 Internal Server Error` - Server error

---

## Transactions Endpoints

### Get All Transactions
Returns all transactions or transactions filtered by account.

**Endpoint:** `GET /transactions`

**Query Parameters:**
- `accountId` (optional) - Filter transactions by account ID

**Examples:**
```
GET /transactions
GET /transactions?accountId=9876543210
```

**Response:**
```json
[
  {
    "id": "5555555555",
    "type": "deposit",
    "amount": 10000,
    "fromAccountId": null,
    "toAccountId": "9876543210",
    "status": "completed",
    "createdAt": "2025-11-25T11:00:00.000Z"
  }
]
```

**Status Codes:**
- `200 OK` - Success
- `500 Internal Server Error` - Server error

---

### Create Transaction
Executes a financial transaction (deposit, withdrawal, or transfer).

**Endpoint:** `POST /transactions`

**Transaction Types:**

#### Deposit
```json
{
  "type": "deposit",
  "amount": 10000,
  "toAccountId": "9876543210"
}
```

#### Withdrawal
```json
{
  "type": "withdrawal",
  "amount": 5000,
  "fromAccountId": "9876543210"
}
```

#### Transfer
```json
{
  "type": "transfer",
  "amount": 3000,
  "fromAccountId": "9876543210",
  "toAccountId": "1111111111"
}
```

**Required Fields:**
- `type` (string) - Transaction type: deposit, withdrawal, or transfer
- `amount` (number) - Amount to transact (must be positive)
- `fromAccountId` (string) - Source account (required for withdrawal and transfer)
- `toAccountId` (string) - Destination account (required for deposit and transfer)

**Response:**
```json
{
  "id": "5555555555",
  "type": "deposit",
  "amount": 10000,
  "fromAccountId": null,
  "toAccountId": "9876543210",
  "status": "completed",
  "createdAt": "2025-11-25T11:00:00.000Z"
}
```

**Status Codes:**
- `201 Created` - Transaction completed successfully
- `400 Bad Request` - Invalid amount, insufficient balance, or missing required fields
- `404 Not Found` - Account not found
- `500 Internal Server Error` - Server error

**Business Rules:**
- Amount must be greater than zero
- Withdrawals and transfers check for sufficient balance
- All transactions are atomic (either fully complete or fail)

---

## Error Response Format

All errors follow this structure:

```json
{
  "error": "Error message description"
}
```

**Common Error Codes:**
- `400` - Bad request (validation failed, insufficient funds)
- `404` - Resource not found
- `500` - Internal server error

---

## Data Models

### Client
```typescript
{
  id: string,
  name: string,
  email: string,
  phone?: string,
  createdAt: string (ISO 8601)
}
```

### Account
```typescript
{
  id: string,
  clientId: string,
  accountType: "checking" | "savings" | "business",
  balance: number,
  createdAt: string (ISO 8601)
}
```

### Transaction
```typescript
{
  id: string,
  type: "deposit" | "withdrawal" | "transfer",
  amount: number,
  fromAccountId?: string,
  toAccountId?: string,
  status: "completed",
  createdAt: string (ISO 8601)
}
```

---

## Notes

- All amounts are in XOF (West African CFA franc)
- Timestamps are in ISO 8601 format (UTC)
- IDs are generated using timestamps for demo purposes
- Data is persisted in JSON files in the `backend/data/` directory