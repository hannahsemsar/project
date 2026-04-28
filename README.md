# Library Management (Spring Boot + Angular)

This workspace now contains a simple full-stack library management app:

- `backend`: Spring Boot REST API for books, members, and loans
- `frontend`: Angular UI for managing books, members, and borrowing/return flows

## Features

- Book CRUD (`/api/books`)
- Member CRUD (`/api/members`)
- Loan creation + return (`/api/loans`)
- MySQL database with seed data

## Backend run

From the project root:

```bash
mvn -pl backend spring-boot:run
```

Backend runs at `http://localhost:8080`.

## Frontend run

From the project root:

```bash
cd frontend
npm install
npm start
```

Frontend runs at `http://localhost:4200` and proxies API calls to the backend.

## Verify backend tests

```bash
mvn -pl backend test
```

## Database config (backend)

- JDBC URL: `jdbc:mysql://localhost:3306/librarymanagement?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC`
- Username: `root`
- Password: `re123456`

Make sure local MySQL is running before starting the backend.
