import { Router } from "express";
import { Token, TokenAuthorize } from "../middleware/tools/Segurity.js";
import { Paginate } from "../middleware/tools/Paginate.js";
import multer from "multer";
import path from "path";
import {
  create_team,
  delete_team,
  list_team_id,
  list_team_own,
  list_teams,
  update_team,
} from "../controllers/team.controller.js";
const router = Router();

const storage = multer.diskStorage({
  destination: path.join("storage/team"),
  filename: (req, file, cb) => {
    cb(null, Math.floor(Math.random() * 50) + file.originalname);
  },
});

const upload = multer({ storage }).array("team_img");

router.post(
  "/create-team",
  Token,
  TokenAuthorize("Super Admin", "Equipo"),
  upload,
  create_team,
); // Crear equipo

router.put(
  "/update-team/:team_id",
  Token,
  TokenAuthorize("Super Admin", "Equipo"),
  upload,
  update_team,
); // Actualizar equipo

router.delete(
  "/delete-team/:team_id",
  Token,
  TokenAuthorize("Super Admin", "Equipo"),
  delete_team,
); // Eliminar equipo

router.get("/list-teams", Paginate, list_teams); // Listar todos los equipos

router.get(
  "/list-team/:team_id",
  Token,
  TokenAuthorize("Super Admin", "Equipo"),
  list_team_id,
); // Listar un solo equipo

router.get("/list-team-own", Token, list_team_own); // Listar equipo propio

export default router;
