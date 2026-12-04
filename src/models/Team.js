import { lstat } from "fs";
import mongoose from "mongoose";
const { Schema } = mongoose;

const team = new Schema(
  {
    name_team: {
      type: String,
      set: function (value) {
        if (!value || typeof value !== "string") return value;

        return value
          .toLowerCase()
          .split(" ")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");
      },
    },
    description: String,
    team_img: Array,
    user: {
      _id: { type: mongoose.Schema.Types.ObjectId, immutable: true },
      first_name: String,
      last_name: String,
      email: String,
      role: String,
      membership: String,
      club: String,
    },
    club: [
      {
        _id: { type: mongoose.Schema.Types.ObjectId, immutable: true },
        name_club: String,
        club_img: Array,
        category: String,
        founded: String,
      },
    ],
    players: [
      {
        user: {
          _id: { type: mongoose.Schema.Types.ObjectId, immutable: true },
          first_name: String,
          last_name: String,
          email: String,
          role: String,
        },
        _id: { type: mongoose.Schema.Types.ObjectId, immutable: true },
        name_player: String,
        avatar: Array,
        age: Number,
        sex: String,
        height: Number,
        municipality: String,
        departament: String,
        activate: Boolean,
      },
    ],
  },
  { timestamps: true, versionKey: false },
);

export const Team = mongoose.model("Team", team);
