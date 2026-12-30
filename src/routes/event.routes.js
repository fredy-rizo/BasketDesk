import { Router } from "express";
import { Token, TokenAuthorize } from "../middleware/tools/Segurity.js";
import { Paginate } from "../middleware/tools/Paginate.js";
import multer from "multer";
import path from "path";
import {
  create_event,
  finish_event,
  list_event,
  list_event_id,
  remove_event,
  update_event,
} from "../controllers/event.controller.js";
const router = Router();

const storage = multer.diskStorage({
  destination: path.join("storage/events"),
  filename: (req, files, cb) => {
    cb(null, Math.floor(Math.random() * 50) + files.originalname);
  },
});

const upload = multer({ storage }).array("event_img");

router.post(
  "/create-event",
  upload,
  Token,
  TokenAuthorize("Super Admin", "Equipo"),
  create_event,
); // Crear evento

router.put(
  "/update/:event_id",
  upload,
  Token,
  TokenAuthorize("Super Admin", "Equipo"),
  update_event,
); // Actualizar evento

router.put(
  "/stade/:event_id",
  Token,
  TokenAuthorize("Super Admin", "Equipo"),
  finish_event,
); // Finalizar evento

router.delete(
  "/remove/:event_id",
  Token,
  TokenAuthorize("Super Admin", "Equipo"),
  remove_event,
); // Eliminar evento

router.get("/list/:owner", Paginate, Token, list_event); // Listar eventos

router.get(
  "/list-one/:event_id",
  Token,
  TokenAuthorize("Super Admin", "Equipo"),
  list_event_id,
); // Listar un solo equipo

export default router;
