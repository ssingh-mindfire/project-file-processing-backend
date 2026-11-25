import app from "./app.js";
import { testDatabaseConnection } from "./config/database.js";
const port = 3000;
testDatabaseConnection()
  .then(() => {
    app.listen(port, () => {
      console.log(`Listening to port ${port}`);
    });
  })
  .catch((error) => {
    console.log(error);
  });
