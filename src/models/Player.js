import mongoose from "mongoose";
const { Schema } = mongoose;

const player = new Schema(
  {
    user: {
      _id: { type: mongoose.Schema.Types.ObjectId, immutable: true },
      first_name: String,
      last_name: String,
      email: String,
      membership: String,
      role: String,
    },
    name_player: String,
    avatar: Array,
    age: Number,
    sex: String,
    height: Number,
    municipality: String,
    departament: String,
    activate: { type: Boolean, default: false },
    team_id: Array,
    total_points: {
      data_type: Number,
    },
    free_shot_pints: {
      data_type: Number,
    },
    tripe_points: {
      data_type: Number,
    },
    total_faults: {
      data_type: Number,
    },
  },
  { timestamps: true, versionKey: false },
);

export const Player = mongoose.model("player", player);
