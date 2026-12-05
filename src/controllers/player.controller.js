import { measureMemory } from "vm";
import { generate_image, delete_image } from "../middleware/utils/process.js";
import { Player } from "../models/Player.js";
import { User } from "../models/User.js";

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const create_player = async (req, res) => {
  try {
    const { name_player, age, sex, height, municipality, departament } =
      req.body;

    if (
      !name_player ||
      !age ||
      !sex ||
      !height ||
      !municipality ||
      !departament
    )
      return res.status(403).json({
        status: false,
        message: "Completa todos los campos para continuar",
      });

    const { avatar, delete_files } = await generate_image(req.files, "avatar");
    delete_image(delete_files);

    const { _id, first_name, last_name, email, membership, role } = req.user;

    const data_player = await Player.findOne({ "user._id": _id });
    if (data_player)
      return res.status(203).json({
        status: false,
        message:
          "Ya has creado un jugador. Recuerda que tienes que activar tu perfil de jugador",
      });

    const new_player = new Player({
      name_player,
      age,
      sex,
      height,
      municipality,
      departament,
      avatar,
      user: { _id, first_name, last_name, email, membership, role },
    });

    const saved_player = await new_player.save();
    await User.updateOne(
      { _id },
      { $set: { id_player: saved_player._id.toString() } },
    );

    res.status(201).json({
      status: true,
      message:
        "Jugador creado correctamente. Recuerda activar tu perfil de jugador",
      saved_player,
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

export const update_player = async (req, res) => {
  try {
    const { player_id } = req.params;
    const { name_player, height, municipality, departament, age } = req.body;

    const data_player = await Player.findById(player_id);
    if (!data_player)
      return res
        .status(403)
        .json({ status: false, message: "Jugador no encontrado" });

    if (
      req.user._id.toString() !== data_player.user._id.toString() &&
      req.user.role !== "Super Admin"
    )
      return res.status(403).json({ status: false, message: "Sin permisos" });

    const update_data = {
      name_player,
      height,
      municipality,
      departament,
      age,
    };

    if (req.files && req.files.length > 0) {
      const { team_img: new_team_img, delete_files: new_delete_files } =
        await generate_image(req.files, "team_img");

      if (Array.isArray(new_team_img) && new_team_img.length > 0) {
        update_data.team_img = new_team_img;
      }

      if (new_delete_files && new_delete_files.length > 0) {
        delete_image(new_delete_files);
      }
    }

    const data_player_update = await Player.findByIdAndUpdate(
      player_id,
      {
        $set: update_data,
      },
      { new: true, runValidators: true },
    );

    res.status(200).json({
      status: true,
      message: "Equipo actualizado correctamente",
      data_player_update,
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

export const remove_player = async (req, res) => {
  try {
    const { player_id } = req.params;

    const data_player = await Player.findById(player_id);
    if (!data_player)
      return res
        .status(404)
        .json({ status: false, message: "Jugador no encontrado" });

    if (req.user._id.toString() !== data_player.user._id.toString())
      return res.status(403).json({ status: false, message: "Sin permiso" });

    await Promise.all([
      Player.deleteOne({ _id: player_id }),
      User.updateOne({ _id: data_player.user }, { id_player: "" }),
    ]);

    res
      .status(200)
      .json({ status: true, message: "Jugador eliminado correctamente" });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const list_player = async (req, res) => {
  try {
    const [cant, data] = await Promise.all([
      Player.countDocuments(),
      Player.find(
        {},
        {
          name_player: 1,
          age: 1,
          sex: 1,
          height: 1,
          municipality: 1,
          departament: 1,
          avatar: 1,
        },
      )
        .skip(req.body.skippig)
        .limit(req.body.limit)
        .lean()
        .sort({ _id: -1 }),
    ]);

    res.status(200).json({
      status: true,
      message: "Cargando jugadores...",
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

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const list_player_id = async (req, res) => {
  try {
    const { player_id } = req.params;

    const data_player = await Player.findById(player_id);
    if (!data_player)
      return res
        .status(404)
        .json({ status: false, message: "Jugador no encontrado" });

    if (
      req.user._id.toString() !== data_player.user._id.toString() &&
      req.user.role !== "Super Admin"
    )
      return res.status(403).json({ status: false, message: "Sin permisos" });

    res
      .status(200)
      .json({ status: false, message: "Cargand jugador...", data_player });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};
