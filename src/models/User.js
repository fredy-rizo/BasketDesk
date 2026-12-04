import mongoose from "mongoose";
import bcrypt from "bcrypt";
const { Schema } = mongoose;

const user = new Schema(
  {
    token: { type: String, default: "" },
    first_name: String,
    last_name: String,
    email: { type: String, required: true },
    password: String,
    avatar: Array,
    sex: {
      type: String,
      enum: ["Masculino", "Femenino", "Otro"],
      required: true,
    },
    id_team: { type: Array, default: [] }, // Solo valido para academias
    id_player: { type: String, default: "" },
    // activate: { type: Boolean, default: false },  // Modificar si se pone validacion de cuenta por codigos
    role: {
      type: String,
      enum: ["Jugador", "Equipo", "Usuario", "Admin", "Super Admin"],
      default: "Usuario",
    },
    membership: {
      type: String,
      enum: ["Sin Plan", "Plan Basico", "Plan Premium", "Plan Avanzado"],
      default: "Sin Plan",
    },
    club: {
      type: mongoose.Schema.Types.ObjectId,
      immutable: true,
    },
    pending_deletion: { type: Boolean, default: false },
    deletion_scheduled_at: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

export const encrypt_password = async (password) => {
  const pass = password.toString();
  return await bcrypt.hash(pass, parseInt(10));
};

export const compare_password = async (password, received_password) => {
  return await bcrypt.compare(password, received_password);
};

export const User = mongoose.model("User", user);

/*
    *    id_team -> Solo valido en array para academias o clubs
        
    *    id_player -> Un solo perfil de jugador por usuario

    *   role ----
        *    --> Jugador - Solo permite visualizacion (por definir)
        *    --> Equipo - Creación de equipos, jugadores de equipo, eventos, clubs, academias
        *    --> Usuario - Solo permite visualizacion de contenido del sistema
        // *    --> Admin - Control para creacion de equipos (por definir)
        *    --> Super Admin - Control total del sistema (cruds completos)

    *   membership ----
        *   --> Sin Plan -  Permite visualizacion de todo el sistema
        *   --> Plan Basico -  Permite crear un equipo, sin limite de jugadores, limite de campeonatos (1 por semana), limite de partidos (5 por campeonato)
        *   --> Plan Premium - Permite crear un equipo, sin limite de jugadores, limite de campeonatos (5 por semana), limite de partidos (15 por campeonato)
        *   --> Plan avanzado - Sin limite de nada
    
    *   club --> Si es false, no deja crear multiples equipos, campeonatos, jugadores, partidos

*/
