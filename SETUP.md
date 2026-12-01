# Local Development Setup

## Prerequisites

Install the following before starting:

- Node.js and npm
- Docker Desktop
- Git

Make sure Docker Desktop is running.

## 1. Clone the project

```bash
git clone <repository-url>
cd project-file-processing-backend
npm install
```

## 2. Pull the PostgreSQL image

This project uses PostgreSQL 17.

```bash
docker pull postgres:17
```

## 3. Create the PostgreSQL container and database

Run the following command once:

```bash
docker volume create project-postgres-data
docker run --name project-postgres -e POSTGRES_USER=app_user -e POSTGRES_PASSWORD=your-local-password -e POSTGRES_DB=file_processing -p 5432:5432 -v project-postgres-data:/var/lib/postgresql/data -d postgres:17
```

Replace `<your-local-password>` with a local development password.

This command creates:

- Container: `project-postgres`
- Database: `file_processing`
- Database user: `app_user`
- Port: `5432`

The named Docker volume preserves database data when the container is removed.

Check that PostgreSQL is ready:

```bash
docker ps

docker exec project-postgres pg_isready -U app_user -d file_processing
```

## 4. Configure the backend

Create the local environment file required by the application. Configure the database connection using these values:

| Setting  | Value                           |
| -------- | ------------------------------- |
| Host     | `localhost`                     |
| Port     | `5432`                          |
| Database | `file_processing`               |
| User     | `app_user`                      |
| Password | The password selected in step 3 |

Use the environment variable names expected by the project's database configuration. Do not commit local credentials.

## 5. Run database migrations

Run migrations in this order:

1. `001_create_tables.sql`
2. `002_create_indexes.sql`
3. `003_add_project_delete_cascade.sql`
4. `004_add_jobs_progress.sql`

From the project root, using Git Bash on Windows:

```bash
MSYS_NO_PATHCONV=1 docker cp ./migrations/001_initial_schema.sql project-postgres:/tmp/001_initial_schema.sql

MSYS_NO_PATHCONV=1 docker exec -it project-postgres psql -U app_user -d file_processing -v ON_ERROR_STOP=1 -f /tmp/001_initial_schema.sql
```

```bash
MSYS_NO_PATHCONV=1 docker cp ./migrations/002_create_indexes.sql project-postgres:/tmp/002_create_indexes.sql

MSYS_NO_PATHCONV=1 docker exec -it project-postgres psql -U app_user -d file_processing -v ON_ERROR_STOP=1 -f /tmp/002_create_indexes.sql
```

```bash
MSYS_NO_PATHCONV=1 docker cp ./migrations/003_add_project_delete_cascade.sql project-postgres:/tmp/003_add_project_delete_cascade.sql

MSYS_NO_PATHCONV=1 docker exec -it project-postgres psql -U app_user -d file_processing -v ON_ERROR_STOP=1 -f /tmp/003_add_project_delete_cascade.sql
```

```bash
MSYS_NO_PATHCONV=1 docker cp ./migrations/004_add_jobs_progress.sql project-postgres:/tmp/004_add_jobs_progress.sql

MSYS_NO_PATHCONV=1 docker exec -it project-postgres psql -U app_user -d file_processing -v ON_ERROR_STOP=1 -f /tmp/004_add_jobs_progress.sql
```

`MSYS_NO_PATHCONV=1` prevents Git Bash from rewriting the container's `/tmp` path.

These migrations are intended for a fresh database. Do not rerun the table-creation migration against an already initialized database.

## 6. Verify the database

Open PostgreSQL:

```bash
docker exec -it project-postgres psql -U app_user -d file_processing
```

List the tables:

```sql
\dt
```

Expected tables:

- `projects`
- `files`
- `jobs`
- `job_files`

Verify the project foreign keys:

```sql
\d files
\d jobs
\d job_files
```

Exit PostgreSQL:

```sql
\q
```

## 7. Build and start the backend

From the project root:

```bash
npm install
npx tsc
npm run start
```

Use the application's configured port to access the API.

## 8. Start the database on subsequent runs

If the container already exists, start it instead of creating another one:

```bash
docker start project-postgres
```

Check its status:

```bash
docker ps
```

To stop it:

```bash
docker stop project-postgres
```

The database and previously applied migrations remain available in the Docker volume.

## Troubleshooting

### Container name already exists

```bash
docker ps -a
```

If `project-postgres` already exists, use:

```bash
docker start project-postgres
```

### Check PostgreSQL logs

```bash
docker logs project-postgres
```

### Port 5432 is already in use

Stop the conflicting PostgreSQL service or choose another host port and update the backend database configuration accordingly.
