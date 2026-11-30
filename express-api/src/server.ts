/** Entry point: reads the settings and starts the server. */

import { createApp } from "./app.js";
import { loadConfig } from "./config.js";

const config = loadConfig(process.env);

createApp(config).listen(config.port, config.host, (error) => {
  // E.g. the port is taken
  if (error) throw error;
  console.log(`API listening on http://${config.host}:${config.port}`);
});
