import mongoose from "mongoose";

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    description: { type: String, default: "" },
    genre: { type: String, required: [true, "Genre is required"], trim: true },
    language: { type: String, required: [true, "Language is required"], trim: true },
    duration: {
      type: Number,
      required: [true, "Duration is required"],
      min: [1, "Duration must be at least 1 minute"]
    },
    poster: { type: String, default: "" },
    releaseDate: { type: Date }
  },
  { timestamps: true }
);

movieSchema.index({ title: 1 });

export default mongoose.model("Movie", movieSchema);
