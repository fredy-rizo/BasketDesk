import { Router } from "express";
import multer from "multer";
import path from "path";
import {
  create_user,
  delete_account,
  list_users,
  login,
  logout,
  update_data_private,
  update_data_user,
  update_password_token,
  update_role,
} from "../controllers/user.controller.js";
import { Token, TokenAuthorize } from "../middleware/tools/Segurity.js";
import { Paginate } from "../middleware/tools/Paginate.js";
const router = Router();

const storage = multer.diskStorage({
  destination: path.join("storage/user"),
  filename: (req, file, cb) => {
    cb(null, Math.floor(Math.random() * 50) + file.originalname);
  },
});

const upload = multer({ storage }).array("avatar");

router.post("/create", upload, create_user); // Crear usuarios

router.post("/login", login); // Iniciar sesion

router.post("/logout", logout); // Cerrar sesion

router.put("/update-password/:user_id", Token, update_password_token); // Actualizar contraseña por medio del token

router.put("/update-data-user/:user_id", upload, Token, update_data_user); // Actualizar datos de usuario

router.put(
  "/update-role/:user_id",
  Token,
  TokenAuthorize("super Admin"),
  update_role,
); // Actualizar permisos de usuario (role)

router.put(
  "/update-information-private/:user_id",
  Token,
  TokenAuthorize("Super Admin"),
  update_data_private,
); // Actualizar datos privados de usuario (membership, club)

router.delete(
  "/delete-account/:user_id",
  Token,
  TokenAuthorize(),
  delete_account,
); // Eliminar cuenta

router.get(
  "/list-users",
  Token,
  TokenAuthorize("Super Admin"),
  Paginate,
  list_users,
); // Listar todos los usuarios

export default router;
