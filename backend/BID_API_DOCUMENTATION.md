# Bid API Documentation

## Overview

The Bid API allows mobile app users to submit bids for various game types. The API handles bid creation, balance deduction, and ledger entry creation automatically.

---

## Game Types Enum

The following game types are supported:

```typescript
enum GameType {
  SINGLE_DIGIT = 'single_digit',
  SINGLE_PANA = 'single_pana',
  DOUBLE_PANA = 'double_pana',
  TRIPLE_PANA = 'triple_pana',
  SP_MOTOR = 'sp_motor',
  DP_MOTOR = 'dp_motor',
  HALF_SANGAM = 'half_sangam',
  FULL_SANGAM = 'full_sangam',
  GROUP_JODI = 'group_jodi',
  GROUP_PANA = 'group_pana',
  JODI_DIGIT = 'jodi_digit',
}
```

## Bid Types Enum

```typescript
enum BidType {
  OPEN = 'open',
  CLOSE = 'close',
}
```

---

## API Endpoints

### 1. Create Bid

**Endpoint:** `POST /bids`

**Authentication:** Required (User JWT token)

**Request Body:**
```json
{
  "marketId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "gameType": "single_digit",
  "type": "open",
  "bidTable": [
    {
      "digit": "1",
      "bid": 120
    },
    {
      "digit": "5",
      "bid": 100
    },
    {
      "digit": "7",
      "bid": 500
    }
  ],
  "totalBid": 3,
  "totalPoints": 720
}
```

**Response (201):**
```json
{
  "statusCode": 201,
  "success": true,
  "message": "Bid created successfully",
  "data": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
    "userId": "65a1b2c3d4e5f6g7h8i9j0k3",
    "marketId": "65a1b2c3d4e5f6g7h8i9j0k1",
    "gameType": "single_digit",
    "type": "open",
    "bidTable": [
      {
        "digit": "1",
        "bid": 120
      },
      {
        "digit": "5",
        "bid": 100
      },
      {
        "digit": "7",
        "bid": 500
      }
    ],
    "totalBid": 3,
    "totalPoints": 720,
    "status": "pending",
    "winAmount": 0,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Responses:**
- `400` - Invalid bid data, insufficient balance, or total mismatch
- `404` - Market or user not found
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (not a user role)

---

### 2. Get All Bids (Current User)

**Endpoint:** `GET /bids`

**Authentication:** Required (User JWT token)

**Query Parameters:**
- `page` (optional, default: 1) - Page number
- `limit` (optional, default: 10) - Items per page
- `marketId` (optional) - Filter by market ID
- `gameType` (optional) - Filter by game type
- `status` (optional) - Filter by status (pending, won, lost, cancelled)

**Example:**
```
GET /bids?page=1&limit=10&marketId=65a1b2c3d4e5f6g7h8i9j0k1&gameType=single_digit&status=pending
```

**Response (200):**
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Bids retrieved successfully",
  "data": [
    {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
      "userId": "65a1b2c3d4e5f6g7h8i9j0k3",
      "marketId": {
        "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
        "name": "Kalyan Market",
        "openTime": "09:00",
        "closeTime": "21:00"
      },
      "gameType": "single_digit",
      "type": "open",
      "bidTable": [...],
      "totalBid": 3,
      "totalPoints": 720,
      "status": "pending",
      "winAmount": 0,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

---

### 3. Get Winning Bids

**Endpoint:** `GET /bids/winning`

**Authentication:** Required (User JWT token)

**Query Parameters:**
- `page` (optional, default: 1) - Page number
- `limit` (optional, default: 10) - Items per page

**Response (200):**
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Winning bids retrieved successfully",
  "data": [
    {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
      "marketId": {
        "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
        "name": "Kalyan Market",
        "openTime": "09:00",
        "closeTime": "21:00"
      },
      "gameType": "single_digit",
      "type": "open",
      "bidTable": [...],
      "totalBid": 3,
      "totalPoints": 720,
      "status": "won",
      "winAmount": 7200,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "totalPages": 1
  }
}
```

---

### 4. Get Bid by ID

**Endpoint:** `GET /bids/:id`

**Authentication:** Required (User JWT token)

**Response (200):**
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Bid retrieved successfully",
  "data": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
    "userId": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k3",
      "name": "John Doe",
      "number": "9876543210"
    },
    "marketId": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "name": "Kalyan Market",
      "openTime": "09:00",
      "closeTime": "21:00"
    },
    "gameType": "single_digit",
    "type": "open",
    "bidTable": [...],
    "totalBid": 3,
    "totalPoints": 720,
    "status": "pending",
    "winAmount": 0,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

## Business Logic

### Bid Creation Process

1. **Validation:**
   - Market exists
   - User exists
   - User has sufficient balance
   - `totalBid` matches `bidTable.length`
   - `totalPoints` matches sum of all bids in `bidTable`

2. **Bid Creation:**
   - Create bid record with status `pending`
   - Deduct balance from user account
   - Create ledger entry with `GAME_AMOUNT` transaction type
   - If balance deduction fails, rollback bid creation

3. **Balance Deduction:**
   - Automatically deducted from user balance
   - Recorded in balance ledger
   - Transaction type: `GAME_AMOUNT`

---

## Bid Status

- `pending` - Bid is placed, waiting for result
- `won` - Bid won, win amount credited
- `lost` - Bid lost
- `cancelled` - Bid cancelled

---

## Error Handling

### Common Errors

1. **Insufficient Balance (400):**
```json
{
  "statusCode": 400,
  "success": false,
  "message": "Insufficient balance",
  "error": "Bad Request"
}
```

2. **Total Mismatch (400):**
```json
{
  "statusCode": 400,
  "success": false,
  "message": "Total bid count mismatch. Expected 3, got 2",
  "error": "Bad Request"
}
```

3. **Market Not Found (404):**
```json
{
  "statusCode": 404,
  "success": false,
  "message": "Market not found",
  "error": "Not Found"
}
```

---

## Mobile App Integration Example

```javascript
// Example: Submit a bid
const submitBid = async (bidData) => {
  try {
    const response = await AxiosClient({
      toolkit,
      url: '/bids',
      method: 'post',
      data: {
        marketId: bidData.marketId,
        gameType: 'single_digit',
        type: 'open',
        bidTable: bidData.bidTable,
        totalBid: bidData.bidTable.length,
        totalPoints: bidData.bidTable.reduce((sum, item) => sum + item.bid, 0),
      },
    });
    
    return response;
  } catch (error) {
    console.error('Bid submission failed:', error);
    throw error;
  }
};
```

---

## Swagger Documentation

The API is documented in Swagger UI:
- **Mobile API Docs:** `http://localhost:3000/api-docs/mobile`
- Look for the **Bids** tag

---

## Notes

1. **Balance Deduction:** Balance is automatically deducted when a bid is created
2. **Transaction Record:** A ledger entry is created for each bid
3. **Validation:** All totals are validated before bid creation
4. **Rollback:** If balance deduction fails, the bid is automatically deleted
5. **User Only:** Only users with `role: 'user'` can create bids

---

**Last Updated:** $(date)

