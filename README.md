# File Processing Backend

A project-based file processing API with file uploads and asynchronous
ZIP compression.

## Tech Stack

- Node.js 22.14
- TypeScript
- Express.js 5
- PostgreSQL 17
- Docker Compose
- Nginx
- Multer for file uploads
- Node.js Worker Threads for ZIP processing
- Swagger UI for API documentation

## Prerequisites

- Docker Desktop with Docker Compose
- Git

You do not need to install Node.js or PostgreSQL locally when running
the application with Docker.

## Project Services

Docker Compose starts these services:

Service Purpose

---

`db` PostgreSQL database
`migrate` Applies pending SQL migrations
`app` Runs the Node.js API
`nginx` Reverse proxy; exposes the API on port 80

The application and migration service connect to PostgreSQL using the
Docker service hostname `db` on port `5432`. PostgreSQL is not published
directly to the host.

## Environment Configuration

Create a `.env` file in the project root, alongside
`docker-compose.yaml`.

Use `.env.example` as a reference. The Compose configuration expects
these variables:

```env
POSTGRES_DB=your_database_name
POSTGRES_USER=your_database_user
POSTGRES_PASSWORD=replace_with_a_secure_password
```

Use your own values. Do not commit `.env` or real credentials to source
control.

## Run the Project

### 1. Clone the repository

```bash
git clone <repository-url>
cd project-file-processing-backend
```

### 2. Configure environment variables

Create `.env` in the project root and populate the required PostgreSQL
variables shown above.

### 3. Build and start the application

```bash
docker compose up -d --build
```

On a fresh setup, run:

```bash
docker compose up -d --build
```

This command builds the application image (if needed) and starts the services in dependency order:

1. **Start PostgreSQL** and wait until its health check reports that it is healthy. Compose does this automatically as part of the full startup command.

   Equivalent standalone command:

   ```bash
   docker compose up -d db
   ```

2. **Run database migrations.** Once PostgreSQL is healthy, Compose starts the migration service. It applies pending SQL migration files and records successfully applied files in `schema_migrations`.

   Equivalent standalone command:

   ```bash
   docker compose up migrate
   ```

   You do not need to run this separately during a normal full startup; Compose runs it automatically.

3. **Start the API.** The `app` service starts after the migration service completes successfully.

4. **Start Nginx.** Nginx acts as the public entry point and forwards requests to the API.

To verify the services:

```bash
docker compose ps
```

To inspect migration and application logs:

```bash
docker compose logs migrate
docker compose logs -f app
```

You do not need to create the database or tables manually when using
this Docker setup. PostgreSQL initializes the database using the
environment variables in `.env`, and the migration runner creates the
schema.

### 4. Verify the services

```bash
docker compose ps
```

Check application logs:

```bash
docker compose logs -f app
```

Check database logs:

```bash
docker compose logs -f db
```

The API is exposed through Nginx on port `80`.

- API base URL: `http://localhost`
- Swagger UI: `http://localhost/api-docs`

## Common Docker Commands

Start services:

```bash
docker compose up -d
```

Rebuild and start services after application or Dockerfile changes:

```bash
docker compose up -d --build
```

View service status:

```bash
docker compose ps
```

Follow application logs:

```bash
docker compose logs -f app
```

Follow Nginx logs:

```bash
docker compose logs -f nginx
```

Restart the API container:

```bash
docker compose restart app
```

Stop and remove containers and the Compose network:

```bash
docker compose down
```

## Database Migrations

SQL migration files are stored in the `migrations/` directory. The
migration runner tracks successfully applied files in the
`schema_migrations` table and skips migrations that have already been
applied.

For a new migration:

1.  Add the next sequential SQL file, for example
    `005_add_a_column.sql`, to `migrations/`.
2.  Do not edit migrations that have already been applied in an existing
    environment. Add a new migration for subsequent schema changes.
3.  Run the migration service:

```bash
docker compose run --rm migrate
```

4.  If the API is already running, restart it if the change requires an
    application restart:

```bash
docker compose restart app
```

The migration service uses the same PostgreSQL database as the API.

## File Storage and Persistence

The application stores files inside `/app/storage` in the API container:

```text
/app/storage/
├── uploads/
└── generated/
```

- Uploaded files are stored in `uploads/`.
- Generated ZIP archives are stored in `generated/`.

Docker Compose mounts the `app_storage` named volume at `/app/storage`,
so these files persist when the API container is recreated.

PostgreSQL data is stored in the `postgres_data` named volume. It
persists across container restarts and ordinary `docker compose down`.

## Background ZIP Processing

ZIP compression is processed asynchronously using Node.js Worker
Threads.

The job lifecycle is:

```text
PENDING -> PROCESSING -> COMPLETED
                       -> FAILED
```

Progress is updated while files are added to the archive. A successfully
completed job is marked with progress `100`.

## Troubleshooting

### Check whether all services are running

```bash
docker compose ps
```

### Inspect application logs

```bash
docker compose logs --tail=100 app
```

### Inspect migration logs

```bash
docker compose logs migrate
```

### Rebuild the application image

```bash
docker compose up -d --build
```

### Run migrations again

```bash
docker compose run --rm migrate
```

The migration runner skips migration files already recorded in
`schema_migrations`.

## Important: Protect Persistent Data

**Do not run the following command unless you intentionally want to
delete the database and stored files:**

```bash
docker compose down -v
```

The `-v` option removes Compose named volumes, including:

- `postgres_data` --- PostgreSQL database contents
- `app_storage` --- uploaded files and generated ZIP archives

Ordinary `docker compose down` does not remove these named volumes.

## Development Notes

- Keep `.env` out of Git; commit `.env.example` with placeholder
  values instead.
- Add database schema changes as new migration files.
- Keep Swagger documentation in sync with API changes.
- Use `docker compose logs` to investigate service startup and runtime
  errors.
