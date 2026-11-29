import express from "express";
import morgan from "morgan";
import cors from "cors";
import config from "./config.js";

import User from "./routes/user.routes.js";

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

export default app;
