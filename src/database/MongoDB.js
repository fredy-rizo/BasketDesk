import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const DB_URI = process.env.MONGODB_URL;
if (!DB_URI) throw new Error("Variable de entorno no definida");

mongoose.set("strictQuery", true);

export const MongoDB = () => {
  mongoose
    .connect(DB_URI, {})
    .then(() => console.log("MongoDB conectado"))
    .catch((err) => console.log("MongoDB no conectado", err));
};
