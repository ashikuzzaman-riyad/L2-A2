import app from "./app";
import { initDB } from "./config/db";
import config from "./config/env";
// import config from "./config";
// import { initDB } from "./db";

const main = async () => {
  app.listen(config.port, () => {
    initDB();
    console.log(`The Express server is running on the port ${config.port}`);
  });
};
main();