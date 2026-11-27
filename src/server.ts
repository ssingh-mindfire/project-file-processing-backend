import app from './app.js';
import { testDatabaseConnection } from './config/database.js';
import { startJobDispatcher } from './services/job-dispatcher.js';

const port = 3000;
testDatabaseConnection()
  .then(() => {
    app.listen(port, () => {
      console.log(`Listening to port ${port}`);
      startJobDispatcher();
    });
  })
  .catch((error) => {
    console.log(error);
  });
