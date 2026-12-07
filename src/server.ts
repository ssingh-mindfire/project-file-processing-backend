import 'dotenv/config';

import app from './app.js';
import { testDatabaseConnection } from './config/database.js';
import { startJobDispatcher } from './services/job-dispatcher.js';

const port = Number(process.env.PORT ?? 3000);

testDatabaseConnection()
  .then(() => {
    app.listen(port, '0.0.0.0', () => {
      console.log(`Listening on port ${port}`);
      startJobDispatcher();
    });
  })
  .catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
