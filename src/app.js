import express from "express";
import morgan from "morgan";
import cors from "cors";
import config from "./config.js";

import User from "./routes/user.routes.js";
import Team from "./routes/team.routes.js";
import Player from "./routes/player.routes.js";
import Event from "./routes/event.routes.js";

const app = express();
console.log(config);

app.set("port", config.PORT);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.use((req, res, next) => {
  console.log("Time:", new Date());
  next();
});

app.use("/api/user", User);
app.use("/api/team", Team);
app.use("/api/player", Player);
app.use("/api/event", Event);

export default app;
