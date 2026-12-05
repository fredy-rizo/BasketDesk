import { Router } from "express";
import { Token, TokenAuthorize } from "../middleware/tools/Segurity.js";
import { Paginate } from "../middleware/tools/Paginate.js";
import multer from "multer";
import path from "path";
import {
  create_player,
  list_player,
  list_player_id,
  remove_player,
  update_player,
} from "../controllers/player.controller.js";
const router = Router();

const storage = multer.diskStorage({
  destination: path.join("storage/player"),
  filename: (req, file, cb) => {
    cb(null, Math.floor(Math.random() * 50) + file.originalname);
  },
});

const upload = multer({ storage }).array("avatar");

router.post("/create-player", Token, upload, create_player); // Crear jugador

router.put(
  "/update/:player_id",
  Token,
  TokenAuthorize("Super Admin", "Usuario", "Equipo"),
  upload,
  update_player,
); // Editar jugador

router.delete(
  "/delete/:player_id",
  Token,
  TokenAuthorize("Super Admin", "Usuario", "Equipo"),
  remove_player,
); // Jugador eliminado

router.get("/list-players", Paginate, list_player); // Listar jugadores

router.get(
  "/list-player/:player_id",
  Token,
  TokenAuthorize("Super Admin", "Usuario", "Equipo"),
  list_player_id,
); // Listar un solo jugador

export default router;
