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

export enum JobStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export interface IJobStatusRow {
  id: string;
  project_id: string;
  type: string;
  status: JobStatus;
  progress: number;
  output_file_id: string | null;
  error_message: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface IZipFile {
  id: string;
  original_name: string;
  storage_path: string;
}

export interface IZipWorkerData {
  jobId: string;
  files: IZipFile[];
}
