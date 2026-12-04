import { beforeEach, afterEach, describe } from 'vitest';

import { cleanTestDatabase } from '../helpers/cleanup-helpers.js';

beforeEach(async () => {
  await cleanTestDatabase();
});

afterEach(async () => {
  await cleanTestDatabase();
});

const jobsRoute = 'api/projects/:projectId/jobs';

describe.skip(`GET ${jobsRoute}`, () => {});
