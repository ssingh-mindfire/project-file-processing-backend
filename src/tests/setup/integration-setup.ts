import { config } from 'dotenv';

config({
  path: '.env.test',
  override: true,
});

if (process.env.POSTGRES_DB !== 'file_processing_test') {
  throw new Error('Integration tests must run against file_processing_test');
}
