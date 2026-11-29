import jwt from "jsonwebtoken";
import config from "../../config.js";
import { User } from "../../models/User.js";

export const Token = async (req, res, next) => {
  const authHeader = req.headers["token"];
  const token = authHeader?.split(" ")[1];

  if (!token)
    return res.status(400).json({ status: false, message: "Sin autorizacion" });

  jwt.verify(token, config.SECRET, async (err, decoded) => {
    if (err) {
      if (err.name === "TokenExpiredError" || err.message === "jwt expired")
        return res
          .status(403)
          .json({ status: false, message: "Sesion finalizada" });

      return res.status(403).json({
        status: false,
        message: `${err.message}. Rechazo en la conexion`,
      });
    }

    const data_user = await User.findById(decoded._id);
    if (!data_user)
      return res
        .status(404)
        .json({ status: false, message: "Usuario no encontrado" });

    req.user = {
      _id: data_user._id,
      first_name: data_user.first_name,
      last_name: data_user.last_name,
      email: data_user.email,
      role: data_user.role,
      // activate: data_user.activate,
      membership: data_user.membership,
      club: data_user.club,
      id_team: data_user.id_team,
      id_player: data_user.id_player,
    };
    next();
  });
};

export const TokenAny = async (req, res, next) => {
  const authHeader = req.headers["token"];
  const token = authHeader?.split(" ")[1];

  if (!token)
    return res.status(400).json({ status: false, message: "Sin autorizacion" });

  try {
    const decoded = jwt.verify(token, config.SECRET);
    const user = await User.findById(decoded._id);

    if (!user)
      return res
        .status(404)
        .json({ status: false, message: "Usuario no encontrado" });

    req.user = {
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      role: user.role,
      // activate: user.activate,
      membership: user.membership,
      club: user.club,
      id_team: user.id_team,
      id_player: user.id_player,
      data: user,
    };
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError")
      return res
        .status(403)
        .json({ status: false, message: "Sesion finalizada" });
    return res.status(403).json({ status: false, message: "Token invalido" });
  }
};

export const TokenAuthorize = (...allowed) => {
  return async (req, res, next) => {
    try {
      if (!req.user)
        return res
          .status(401)
          .json({ status: false, message: "No autenticado" });

      // if (!req.user.activate)
      //   return res
      //     .status(403)
      //     .json({ status: false, message: "Usuario inactivo" });

      if (!allowed.length) return next();

      if (req.user.role === "Super Admin") return next();

      const has_permission = allowed.some((permission) => {
        if (permission === "club") return req.user.club === true;

        if (req.user.role === permission) return true;

        if (req.user.membership === permission) return true;

        return false;
      });

      if (has_permission) return next();

      return res
        .status(403)
        .json({ status: false, message: "No tienes permisos suficientes" });
    } catch (err) {
      console.error("Error en TokenAuthorize", err);
      return res
        .status(500)
        .json({ status: false, message: "Error al validar autorizacion" });
    }
  };
};
