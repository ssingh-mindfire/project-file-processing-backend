export interface ICreateProjectInput {
  name: string;
  description: string | null;
}

export interface IProjectUpdate {
  name?: string;
  description?: string | null;
}

export interface IZipOutput {
  storagePath: string;
  storedName: string;
  size: number;
}

export type JobStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface IJobStatusRow {
  id: string;
  project_id: string;
  type: string;
  status: JobStatus;
  output_file_id: string | null;
  error_message: string | null;
  created_at: Date;
  updated_at: Date;
}
