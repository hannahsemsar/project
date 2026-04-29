# Library Management (Spring Boot + Angular)

This workspace now contains a simple full-stack library management app:

- `backend`: Spring Boot REST API for books, members, and loans
- `frontend`: Angular UI for managing books, members, and borrowing/return flows

## Features

- Book CRUD (`/api/books`)
- Member CRUD (`/api/members`)
- Loan creation + return (`/api/loans`)
- MySQL database with seed data

## Runtime configuration

Backend supports environment variables (local defaults remain unchanged):

- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `JWT_SECRET`
- `JWT_EXPIRATION_MS`
- `CORS_ALLOWED_ORIGINS` (comma-separated, for example `https://app.example.com`)
- `JPA_DDL_AUTO`
- `SERVER_PORT`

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

## Docker images

Build backend and frontend images from the project root:

```bash
docker build -t library-backend:local ./backend
docker build -t library-frontend:local ./frontend
```

If you run the backend in Docker against a MySQL server on your Mac, do **not** use `localhost` in `DB_URL`. Inside the container, `localhost` points to the container itself. Use `host.docker.internal` instead.

Optional local smoke test (backend uses MySQL running on your Mac, frontend proxies `/api` inside the task/container):

```bash
docker network create library-net
docker run -d --name library-backend --network library-net -p 8080:8080 \
  -e DB_URL="jdbc:mysql://host.docker.internal:3306/librarymanagement?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC" \
  -e DB_USERNAME="root" \
  -e DB_PASSWORD="re123456" \
  -e JWT_SECRET="replace-with-a-long-random-secret" \
  library-backend:local
docker run -d --name library-frontend --network library-net -p 80:80 \
  -e BACKEND_UPSTREAM="http://library-backend:8080" \
  library-frontend:local
```

## Docker Compose (recommended for local containers)

This repo now includes `compose.yml` that starts MySQL, backend, and frontend together with the correct service-to-service networking.

```bash
docker compose up --build -d
```

Services:

- Frontend: `http://localhost:18000`
- Backend API: `http://localhost:18080/api`
- MySQL: internal Compose service `mysql:3306`

Stop the stack with:

```bash
docker compose down
```

To remove the MySQL data volume too:

```bash
docker compose down -v
```

## AWS ECS (Fargate) deployment

This repo includes a starter task definition at `deploy/ecs/task-definition.json`.

1. Create ECR repositories: `library-backend` and `library-frontend`.
2. Push images:

```bash
aws ecr get-login-password --region <REGION> | docker login --username AWS --password-stdin <ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com
docker tag library-backend:local <ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/library-backend:latest
docker tag library-frontend:local <ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/library-frontend:latest
docker push <ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/library-backend:latest
docker push <ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/library-frontend:latest
```

3. Store secrets in SSM Parameter Store (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`) and update the ARNs in `deploy/ecs/task-definition.json`.
4. Register the task definition and deploy it to your ECS service:

```bash
aws ecs register-task-definition --cli-input-json file://deploy/ecs/task-definition.json
aws ecs update-service --cluster <CLUSTER_NAME> --service <SERVICE_NAME> --force-new-deployment
```

5. Put the ECS service behind an Application Load Balancer and set `CORS_ALLOWED_ORIGINS` to your public frontend domain.

