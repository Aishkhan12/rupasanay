# Rupa999 API

A NestJS-based REST API with MongoDB, Swagger documentation, and Admin authentication.

## Features

- **NestJS Framework**: Modern, scalable Node.js framework
- **MongoDB**: Database using Mongoose
- **Swagger Documentation**: API documentation at `/api-docs`
- **Admin Authentication**: Complete admin login and registration system
- **Password Hashing**: Secure password storage using bcrypt

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- MongoDB (local or cloud instance)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd rupa999-api
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```bash
PORT=3000
MONGODB_URI=mongodb://localhost:27017/rupa999
```

4. Make sure MongoDB is running on your system or update the `MONGODB_URI` in `.env`

## Running the Application

### Development Mode
```bash
npm run start:dev
```

### Production Mode
```bash
npm run build
npm run start:prod
```

## API Documentation

Once the server is running, access the Swagger API documentation at:
```
http://localhost:3000/api-docs
```

## Endpoints

### Admin Endpoints

#### Register Admin
```
POST /admin/register
Body: {
  "email": "admin@example.com",
  "password": "SecurePassword123!",
  "name": "John Doe"
}
```

#### Login Admin
```
POST /admin/login
Body: {
  "email": "admin@example.com",
  "password": "SecurePassword123!"
}
```

#### Get All Admins
```
GET /admin
```

### Health Check
```
GET /
GET /health
```

## Project Structure

```
rupa999-api/
├── src/
│   ├── admin/
│   │   ├── dto/
│   │   │   ├── create-admin.dto.ts
│   │   │   └── login-admin.dto.ts
│   │   ├── admin.controller.ts
│   │   ├── admin.module.ts
│   │   ├── admin.schema.ts
│   │   └── admin.service.ts
│   ├── app.controller.ts
│   ├── app.module.ts
│   ├── app.service.ts
│   └── main.ts
├── .env
├── .gitignore
├── nest-cli.json
├── package.json
├── README.md
└── tsconfig.json
```

## License

UNLICENSED
