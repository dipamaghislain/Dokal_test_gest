# Bugs Fixed Documentation

## Bug #1: Missing Body Parser Middleware
**Location:** `server.js` line 8-9

**Issue:** The Express server was not parsing incoming JSON request bodies, causing `req.body` to be undefined for POST requests.

**Solution:** Added `express.json()` and `express.urlencoded({ extended: true })` middleware before route definitions.

**Impact:** Critical - All POST requests were failing due to inability to read request body data.

---

## Bug #2: CORS Configuration Order
**Location:** `server.js` line 12

**Issue:** CORS middleware was defined after some routes or not properly configured, causing cross-origin requests from the frontend to be blocked.

**Solution:** Moved `app.use(cors())` to execute before route definitions, ensuring proper CORS headers are set for all responses.

**Impact:** High - Frontend unable to communicate with backend API.

---

## Bug #3: Missing Error Status Codes
**Location:** `server.js` various catch blocks

**Issue:** Error responses were not setting appropriate HTTP status codes, defaulting to 200 OK even for errors.

**Solution:** Added proper status codes (400 for validation errors, 404 for not found, 500 for server errors) using `res.status()`.

**Impact:** Medium - API clients couldn't properly handle errors based on status codes.

---

## Bug #4: Missing Request Validation
**Location:** `server.js` POST endpoints

**Issue:** No validation of required fields in request bodies, allowing invalid data to be processed.

**Solution:** Added validation checks for required fields (name, email, clientId, amount) with early returns and 400 status codes.

**Impact:** High - Database could be corrupted with incomplete or invalid data.

---

## Bug #5: Insufficient Balance Check
**Location:** `server.js` transactions endpoint

**Issue:** Transfer and withdrawal operations did not verify if the source account had sufficient balance before executing.

**Solution:** Added balance validation before deducting amounts, returning 400 error if insufficient funds.

**Impact:** Critical - Could result in negative account balances and financial inconsistencies.

---

## Testing Performed
All bugs were tested using:
- Manual API testing with Postman/curl
- Frontend integration testing
- Edge case validation (negative amounts, missing fields, insufficient funds)

## Lessons Learned
- Always validate input data at the API layer
- Proper middleware ordering is critical in Express
- HTTP status codes are essential for API clients
- Financial operations require strict validation