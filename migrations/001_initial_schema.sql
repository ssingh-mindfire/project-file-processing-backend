CREATE TABLE projects (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(250) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE files (
    id VARCHAR(50) PRIMARY KEY,
    project_id VARCHAR(50) NOT NULL,
    original_name VARCHAR(250) NOT NULL,
    stored_name VARCHAR(250) NOT NULL,
    size BIGINT NOT NULL,
    storage_path TEXT NOT NULL,
    file_type VARCHAR(20) NOT NULL
        CHECK (file_type IN ('UPLOADED', 'GENERATED')),
    mime_type VARCHAR(250),
    checksum TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_files_project
        FOREIGN KEY (project_id) REFERENCES projects(id)
);


CREATE TABLE jobs (
    id VARCHAR(50) PRIMARY KEY,
    project_id VARCHAR(50) NOT NULL,
    type VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL
        CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
    output_file_id VARCHAR(50),
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_jobs_project
        FOREIGN KEY (project_id) REFERENCES projects(id),

    CONSTRAINT fk_jobs_output_file
        FOREIGN KEY (output_file_id) REFERENCES files(id)
);

CREATE TABLE job_files (
    job_id VARCHAR(50) NOT NULL,
    file_id VARCHAR(50) NOT NULL,

    PRIMARY KEY (job_id, file_id),

    FOREIGN KEY (job_id) REFERENCES jobs(id),
    FOREIGN KEY (file_id) REFERENCES files(id)
);