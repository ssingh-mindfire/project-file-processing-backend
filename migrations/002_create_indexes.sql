CREATE INDEX IF NOT EXISTS idx_files_project_type_created
ON files (project_id, file_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_jobs_project_status
ON jobs (project_id, status);

CREATE INDEX IF NOT EXISTS idx_jobs_output_file
ON jobs (output_file_id);

CREATE INDEX IF NOT EXISTS idx_job_files_file
ON job_files (file_id);

