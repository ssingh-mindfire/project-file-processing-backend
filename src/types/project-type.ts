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
