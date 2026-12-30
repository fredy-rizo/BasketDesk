import mongoose from "mongoose";
const { Schema } = mongoose;

const event = new Schema(
  {
    user: {
      _id: { type: mongoose.Schema.Types.ObjectId, immutable: true },
      first_name: String,
      last_name: String,
      email: String,
      role: String,
      membership: String,
    },
    title: String,
    description: String,
    event_img: Array,
    start_date: String,
    end_date: String,
    category: {
      type: String,
      enum: ["Masculino", "Femenino", "Mixto"],
    }, // Tener en cuenta este campo para noticas y partidos
    location: String,
    stade: {
      type: String,
      enum: ["Finalizado", "En curso", "Pausado", "No empezado"],
      default: "No empezado",
    }, // Tener en cuenta este campo para noticias y partidos
    type_event_classification: {
      type: String,
      enum: ["Fase de grupos", "Eliminacion directa"],
    }, // Tener en cuenta este campo para noticias y partidos
  },
  { timestamps: true, versionKey: false },
);

export const Event = mongoose.model("event", event);
