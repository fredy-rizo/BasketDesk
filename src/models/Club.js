import mongoose from "mongoose";
const { Schema } = mongoose;

const club = new Schema(
  {
    name_club: String,
    club_img: Array,
    banner_img: Array,
    category: String,
    description: String,
    founded: String,
    teams: [
      {
        user: {
          _id: { type: mongoose.Schema.Types.ObjectId, immutable: true },
          first_name: String,
          last_name: String,
          email: String,
          membership: String,
          role: String,
        },
        _id: { _id: mongoose.Schema.Types.ObjectId, immutable: true },
        name_team: String,
        team_img: Array,
      },
    ],
    user: {
      _id: { type: mongoose.Schema.Types.ObjectId, immutable: true },
      first_name: String,
      last_name: String,
      membership: String,
      email: String,
    },
  },
  { timestamps: true, versionKey: false },
);

export const Club = mongoose.model("club", club);
