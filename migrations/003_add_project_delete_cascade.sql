BEGIN;

ALTER TABLE files
    DROP CONSTRAINT fk_files_project,
    ADD CONSTRAINT fk_files_project
        FOREIGN KEY (project_id)
        REFERENCES projects(id)
        ON DELETE CASCADE;

ALTER TABLE jobs
    DROP CONSTRAINT fk_jobs_project,
    ADD CONSTRAINT fk_jobs_project
        FOREIGN KEY (project_id)
        REFERENCES projects(id)
        ON DELETE CASCADE;

ALTER TABLE job_files
    DROP CONSTRAINT job_files_job_id_fkey,
    ADD CONSTRAINT job_files_job_id_fkey
        FOREIGN KEY (job_id)
        REFERENCES jobs(id)
        ON DELETE CASCADE;

ALTER TABLE job_files
    DROP CONSTRAINT job_files_file_id_fkey,
    ADD CONSTRAINT job_files_file_id_fkey
        FOREIGN KEY (file_id)
        REFERENCES files(id)
        ON DELETE CASCADE;

COMMIT;