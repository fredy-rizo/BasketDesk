import app from "./app.js";
import config from "./config.js";
import { MongoDB } from "./database/MongoDB.js";
import "./middleware/tools/NodeCron.js";

const PORT = config.PORT || 2005;
const start = performance.now();

app.listen(PORT, () => {
  console.log(`Server-startup -> ${(performance.now() - start).toFixed(2)}.ms`);
  console.log(`Servidor corriendo en ${PORT}`);
  MongoDB();
});
