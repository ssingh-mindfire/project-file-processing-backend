BEGIN;

CREATE INDEX IF NOT EXISTS idx_files_project_type_created
ON files (project_id, file_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_jobs_project_status
ON jobs (project_id, status);

CREATE INDEX IF NOT EXISTS idx_jobs_output_file
ON jobs (output_file_id);

CREATE INDEX IF NOT EXISTS idx_job_files_file
ON job_files (file_id);

COMMIT;

/* docker cp ./migrations/002_create_indexes.sql project-postgres:/tmp/002_create_indexes.sql 
docker exec -it project-postgres psql -U app_user -d file_processing -v ON_ERROR_STOP=1 -f /tmp/002_create_indexes.sql
*/
