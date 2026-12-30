import { generate_image, delete_image } from "../middleware/utils/process.js";
import { Event } from "../models/Event.js";
import mongoose from "mongoose";

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const create_event = async (req, res) => {
  try {
    const {
      title,
      description,
      start_date,
      end_date,
      category,
      location,
      type_event_classification,
    } = req.body;

    if (
      !title ||
      !description ||
      !start_date ||
      !end_date ||
      !category ||
      !location ||
      !type_event_classification
    )
      return res.status(403).json({
        status: false,
        message: "Completa todos los campos para continuar",
      });

    const { _id, first_name, last_name, email, role, membership } = req.user;
    if (role === "Equipo") {
      const event_count = await Event.countDocuments({
        "user._id": new mongoose.Types.ObjectId(_id),
      });

      let max_event = 0;

      switch (membership) {
        case "Plan Basico":
          max_event = 1;
          break;
        case "Plan Premium":
          max_event = 2;
          break;
        case "Plan Avanzado":
          max_event = Infinity;
          break;
        default:
          max_event = 0;
          break;
      }

      if (event_count >= max_event)
        return res.status(403).json({
          status: false,
          message: `Con tu ${membership} solo puedes registrar hasta ${max_event} eventos`,
        });
    }

    const { event_img, delete_files } = await generate_image(
      req.files,
      "event_img",
    );
    delete_image(delete_files);

    const new_event = new Event({
      title,
      description,
      start_date,
      end_date,
      category,
      location,
      type_event_classification,
      event_img,
      user: { _id, first_name, last_name, email, role, membership },
    });

    const data = await new_event.save();
    res
      .status(200)
      .json({ status: true, message: "Evento creado correctamente", data });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const update_event = async (req, res) => {
  try {
    const { event_id } = req.params;
    const { title, description, start_date, end_date, category, location } =
      req.body;

    const data_event = await Event.findById(event_id);
    if (!data_event)
      return res
        .status(404)
        .json({ status: false, message: "Evento no encontrado" });

    if (
      req.user._id.toString() !== data_event.user._id.toString() &&
      req.user.role !== "Super Admin"
    )
      return res.status(403).json({ status: false, message: "Sin permisos" });

    const update_data = {
      title,
      description,
      start_date,
      end_date,
      category,
      location,
    };

    if (req.files && req.files.length > 0) {
      const { event_img: new_event_img, delete_files: new_delete_files } =
        await generate_image(req.files, "event_img");

      if (Array.isArray(new_event_img) && new_event_img.length > 0) {
        update_data.event_img = new_event_img;
      }

      if (new_delete_files && new_delete_files.length > 0) {
        delete_image(new_delete_files);
      }
    }

    const data_event_update = await Event.findByIdAndUpdate(
      event_id,
      {
        $set: update_data,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    res.status(200).json({
      status: true,
      message: "Evento actualizado correctamente",
      data_event_update,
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

export const finish_event = async (req, res) => {
  try {
    const { event_id } = req.params;
    const { stade } = req.body;

    const data_event = await Event.findById(event_id);
    if (!data_event)
      return res
        .status(404)
        .json({ status: false, message: "Evento no encontrado" });

    if (
      req.user._id.toString() !== data_event.user._id.toString() &&
      req.user.role !== "Super Admin"
    )
      return res.status(403).json({ status: false, message: "Sin permisos" });

    res.status(200).json({ status: true, message: `Evento ${stade}` });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const remove_event = async (req, res) => {
  try {
    const { event_id } = req.params;

    const data_event = await Event.findById(event_id);
    if (!data_event)
      return res
        .status(404)
        .json({ status: false, message: "Evento no encontrado" });

    if (
      req.user._id.toString() !== data_event.user._id.toString() &&
      req.user.role !== "Super Admin"
    )
      return res.status(403).json({ status: false, message: "Sin permisos" });

    await Event.deleteOne({ _id: event_id });
    res
      .status(200)
      .json({ status: true, message: "Evento eliminado correctamente" });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

export const list_event = async (req, res) => {
  try {
    const owner = req.params.owner;
    const data_user = req.user._id;

    let data_filter = {};

    // 0 -> TODOS
    // 1 -> PROPIOS

    if (owner > 0) {
      data_filter = {
        "user._id": data_user,
      };
    } else {
      data_filter = {
        stade: "En curso",
      };
    }

    const data = await Event.find(data_filter)
      .skip(req.body.skippag)
      .limit(req.body.limit)
      .lean()
      .sort({ _id: -1 });

    const count = await Event.countDocuments(data_filter);
    res.status(200).json({
      status: true,
      message: "Cargando...",
      data,
      pagination: {
        pag: req.params.pag,
        perpage: req.body.limit,
        pags: Math.ceil(count / req.body.limit),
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

export const list_event_id = async (req, res) => {
  try {
    const { event_id } = req.params;

    const data_event = await Event.findById(event_id);
    // console.log("EVENT", data_event, "EVENT");
    if (!data_event)
      return res
        .status(404)
        .json({ status: false, message: "Evento no encontrado" });

    if (
      req.user._id.toString() !== data_event.user._id.toString() &&
      req.user.role !== "Super Admin"
    )
      return res.status(403).json({ status: false, message: "Sin permisos" });

    res
      .status(200)
      .json({ status: true, message: "Cargando evento...", data_event });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};
