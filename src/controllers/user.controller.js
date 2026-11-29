import { generate_image, delete_image } from "../middleware/utils/process.js";
import { User, encrypt_password, compare_password } from "../models/User.js";
import config from "../config.js";
import jwt from "jsonwebtoken";

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const create_user = async (req, res) => {
  try {
    const { first_name, last_name, email, password, sex } = req.body;

    if (!first_name || !last_name || !email || !password || !sex)
      return res.status(403).json({
        status: false,
        message: "Por favor completa todos los campos para continuar",
      });

    const data_user = await User.findOne({ email: email.toLowerCase() });
    if (data_user)
      return res.status(403).json({
        status: false,
        message:
          "Este correo ya se encuentra registrado. Intentao con uno distinto o inicia sesión",
      });

    const { avatar, delete_files } = await generate_image(req.files, "avatar");
    delete_image(delete_files);

    const pass = await encrypt_password(password);

    const new_user = new User({
      first_name,
      last_name,
      email,
      sex,
      password: pass,
      avatar: avatar ? avatar : [],
    });

    const saved_user = await new_user.save();
    res.status(201).json({
      status: true,
      message: "Cuenta creada correctamente",
      saved_user,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || (!password && password !== ""))
      return res.status(403).json({
        status: false,
        message: "Completa todos los campos para iniciar sesion",
      });

    const data_user = await User.findOne({ email });
    if (!data_user)
      return res
        .status(203)
        .json({ status: false, message: "Email no encontrado" });

    if (data_user.pending_deletion && data_user.deletion_scheduled_at) {
      const now = new Date();

      if (now < data_user.deletion_scheduled_at) {
        ((data_user.pending_deletion = false),
          (data_user.deletion_scheduled_at = null));
        await data_user.save();

        return res
          .status(200)
          .json({ status: true, message: "Cuenta recuperada exitosamente" });
      } else {
        return res
          .status(404)
          .json({ status: false, message: "Usuario no encontrado" });
      }
    }

    const validate_password = await compare_password(
      password,
      data_user.password,
    );
    if (!validate_password)
      return res
        .status(203)
        .json({ status: false, message: "Contraseña invalida" });

    const token = jwt.sign(
      {
        _id: data_user._id,
        first_name: data_user.first_name,
        last_name: data_user.last_name,
        email: data_user.email,
        avatar: data_user.avatar,
        sex: data_user.sex,
        id_team: data_user.id_team,
        id_player: data_user.id_player,
        role: data_user.role,
      },
      config.SECRET,
      {
        expiresIn: "365d",
      },
    );

    const new_user = {
      id: data_user.id,
      token: token,
    };

    await User.updateOne({ _id: data_user.id }, new_user);
    res.status(200).json({
      status: true,
      message: "Bienvenido!",
      token,
      usuario: {
        _id: data_user._id,
        first_name: data_user.first_name,
        last_name: data_user.last_name,
        email: data_user.email,
        avatar: data_user.avatar,
        sex: data_user.sex,
        id_team: data_user.id_team,
        id_player: data_user.id_player,
        role: data_user.role,
      },
    });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const logout = async (req, res) => {
  try {
    const { email } = req.body;

    const data_user = await User.findOne({ email });

    if (data_user) {
      await User.updateOne({ _id: data_user._id }, { $set: { token: "" } });
      return res.status(200).json({ status: true, message: "Vuelve pronto" });
    } else {
      return res
        .status(404)
        .json({ status: false, message: "Usuario no encontrado" });
    }
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const update_password_token = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { email, new_password, confirm_new_password } = req.body;

    const data_user = await User.findById(user_id);
    if (!data_user)
      return res
        .status(404)
        .json({ status: false, message: "Usuario no encontrado" });

    if (user_id !== data_user._id.toString())
      return res.status(403).json({ status: false, message: "Sin permisos" });

    const emails = await User.findOne({ email });
    if (email !== emails.email.toString())
      return res
        .status(403)
        .json({ status: false, message: "Email no coincide" });

    const bcrypt_has = await encrypt_password(
      new_password && confirm_new_password,
    );
    data_user.password = bcrypt_has;
    await data_user.save();

    res
      .status(200)
      .json({ status: true, message: "Contraseña actualizada correctamente" });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const update_data_user = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { first_name, last_name } = req.body;

    const data_user = await User.findById(user_id);
    if (!data_user)
      return res
        .status(404)
        .json({ status: false, message: "Usuario no encontrado" });

    if (user_id !== data_user._id.toString())
      return res.status(403).json({ status: false, message: "Sin permisos" });

    const update_data = {
      first_name,
      last_name,
    };

    if (req.files && req.files.length > 0) {
      const { avatar: new_avatar, delete_files: new_delete_files } =
        await generate_image(req.files, "avatar");

      console.log("Avatar generado:", new_avatar);
      if (Array.isArray(new_avatar) && new_avatar.length > 0) {
        update_data.avatar = new_avatar;
      }

      if (new_delete_files && new_delete_files.length > 0) {
        delete_image(new_delete_files);
      }
    }

    const user_updated = await User.findByIdAndUpdate(
      user_id,
      { $set: update_data },
      { new: true, runValidators: true },
    );

    console.log("Files recibidos:", req.files);
    console.log("UpdateData:", user_updated);

    res.status(200).json({
      status: true,
      message: "Datos actualizados correctamente",
      user_updated,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const update_role = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { role } = req.body;

    const data_user = await User.findById(user_id);
    if (!data_user)
      return res
        .status(404)
        .json({ status: false, message: "Usuario no encontrado" });

    const data_update = await User.updateOne(
      { _id: user_id },
      { $set: { role } },
    );

    res.status(200).json({
      status: true,
      message: "Permisos actualizados correctamente",
      data_update,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const update_data_private = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { membership, club } = req.body;

    const data_user = await User.findById(user_id);
    if (!data_user)
      return res
        .status(404)
        .json({ status: false, message: "Usuario no encontrado" });

    const data_update_private = await User.updateOne(
      { _id: user_id },
      { $set: { membership, club } },
    );

    res.status(200).json({
      status: true,
      message: "Información privada actualizada correctamente",
      data_update_private,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const delete_account = async (req, res) => {
  try {
    const { user_id } = req.params;

    if (req.user._id.toString() !== user_id && req.user.role !== "Super Admin")
      return res.status(403).json({ status: false, message: "Sin permisos" });

    const deletion_date = new Date(Date.now() + 48 * 60 * 60 * 1000);
    const update_user = await User.findByIdAndUpdate(
      user_id,
      {
        pending_deletion: true,
        deletion_scheduled_at: deletion_date,
      },
      {
        new: true,
      },
    );

    if (!update_user)
      return res
        .status(404)
        .json({ status: false, message: "Usuario no encontrado" });

    res.status(200).json({
      status: true,
      message:
        "Solicitud recibida. La cuenta se eliminara en 48 horas. Inicia sesion antes de este tiempo para cancelar la solicitud",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const list_users = async (req, res) => {
  try {
    const cant = await User.find(
      {},
      {
        avatar: 1,
        first_name: 1,
        last_name: 1,
        email: 1,
        role: 1,
        sex: 1,
        id_team: 1,
        id_player: 1,
        membership: 1,
        club: 1,
      },
    ).countDocuments();
    const data = await User.find(
      {},
      {
        avatar: 1,
        first_name: 1,
        last_name: 1,
        email: 1,
        role: 1,
        sex: 1,
        id_team: 1,
        id_player: 1,
        membership: 1,
        club: 1,
      },
    )
      .skip(req.body.skippag)
      .limit(req.body.limit)
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: true,
      message: "Cargando usuarios",
      data,
      pagination: {
        pag: req.params.pag,
        perpage: req.body.limit,
        pags: Math.ceil(cant / req.body.limit),
      },
    });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};
