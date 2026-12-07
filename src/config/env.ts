import 'dotenv/config';

interface PostgresConfig {
  postgres: {
    host: string;
    port: number;
    database: string;
    user: string;
    password: string;
  };
}

const requiredEnv = (key: string): string => {
  const value = process.env[key];

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
};

const port = Number(requiredEnv('POSTGRES_PORT'));

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('POSTGRES_PORT must be a valid port number');
}

export const env: PostgresConfig = {
  postgres: {
    host: requiredEnv('POSTGRES_HOST'),
    port,
    database: requiredEnv('POSTGRES_DB'),
    user: requiredEnv('POSTGRES_USER'),
    password: requiredEnv('POSTGRES_PASSWORD'),
  },
};
