import { generate_image, delete_image } from "../middleware/utils/process.js";
import { Player } from "../models/Player.js";
import { User } from "../models/User.js";
import { Team } from "../models/Team.js";
import mongoose from "mongoose";

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const create_team = async (req, res) => {
  try {
    const { name_team, description } = req.body;

    if (!name_team || !description)
      return res.status(403).json({
        status: false,
        message: "Completa todos los campos para registrar un equipo",
      });

    const data_team = await Team.findOne({ name_team });
    if (data_team)
      return res.status(404).json({
        status: false,
        message:
          "Ya existe un equipo registrado con este nombre o uno similar, por favor intenta con uno diferente",
      });

    const { _id, first_name, last_name, email, role, membership, club } =
      req.user;

    if (role === "Equipo") {
      const team_count = await Team.countDocuments({
        "user._id": new mongoose.Types.ObjectId(_id),
      });

      let max_teams = 0;

      switch (membership) {
        case "Plan Basico":
          max_teams = 1;
          break;
        case "Plan Premium":
          max_teams = 2;
          break;
        case "Plan Avanzado":
          max_teams = Infinity;
          break;
        default:
          max_teams = 0;
          break;
      }

      if (team_count >= max_teams)
        return res.status(403).json({
          status: false,
          message: `Con tu ${membership} solo puedes registrar hasta ${max_teams} equipo(s)`,
        });
    }

    const { team_img, delete_files } = await generate_image(
      req.files,
      "team_img",
    );
    delete_image(delete_files);

    const new_team = new Team({
      name_team,
      description,
      team_img: team_img ? team_img : [],
      user: {
        _id,
        first_name,
        last_name,
        email,
        role,
        membership,
        club,
      },
    });

    const data_save = await new_team.save();
    await User.findByIdAndUpdate(
      _id,
      { $addToSet: { id_team: data_save._id } },
      { new: true },
    );

    res.status(201).json({
      status: true,
      message: "Equipo creado correctamente",
      data_save,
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

export const update_team = async (req, res) => {
  try {
    const { team_id } = req.params;
    const { name_team, description } = req.body;

    const data_team = await Team.findById(team_id);
    if (!data_team)
      return res
        .status(404)
        .json({ status: false, message: "Equipo no encontrado" });

    if (
      req.user._id.toString() !== data_team.user._id.toString() &&
      req.user.role !== "Super Admin"
    )
      return res.status(403).json({ status: false, message: "Sin permisos" });

    const update_data = {
      name_team,
      description,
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

    const data_team_update = await Team.findByIdAndUpdate(
      team_id,
      {
        $set: update_data,
      },
      { new: true, runValidators: true },
    );

    res.status(200).json({
      status: true,
      message: "Equipo actualizado correctamente",
      data_team_update,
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

export const delete_team = async (req, res) => {
  try {
    const { team_id } = req.params;

    const data_team = await Team.findById(team_id);
    if (!data_team)
      return res
        .status(404)
        .json({ status: false, message: "Equipo no encontrado" });

    if (
      req.user._id.toString() !== data_team.user._id.toString() &&
      req.user.role !== "Super Admin"
    )
      return res.status(403).json({ status: false, message: "Sin permisos" });

    await Team.deleteOne({ _id: team_id });
    res
      .status(200)
      .json({ status: true, message: "Equipo eliminado correctamente" });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const list_teams = async (req, res) => {
  try {
    const cant = await Team.find().countDocuments();
    const data = await Team.find()
      .skip(req.body.skippag)
      .limit(req.body.limit)
      .sort({ _id: -1 })
      .lean()
      .select("_id name_team description team_img");

    res.status(200).json({
      status: true,
      message: "Cargando equipo...",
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

export const list_team_id = async (req, res) => {
  try {
    const { team_id } = req.params;

    const data_team = await Team.findById(team_id);
    // console.log("data_team 1", data_team);
    if (!data_team)
      return res
        .status(404)
        .json({ status: false, message: "Equipo no encontrado" });

    if (
      req.user._id.toString() !== data_team.user._id.toString() &&
      req.user.role !== "Super Admin"
    )
      return res.status(403).json({ status: false, message: "Sin permisos" });

    res
      .status(200)
      .json({ status: true, message: "Cargando equipo...", data_team });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const list_team_own = async (req, res) => {
  try {
    const user_id = req.user._id;

    const data_team = await Team.find({ "user._id": user_id })
      .lean()
      .select("_id user name_team description team_img");
    if (!data_team)
      return res
        .status(404)
        .json({ status: false, message: "Equipo no encontrado" });

    res.status(200).json({ status: true, message: "Cargando...", data_team });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};
