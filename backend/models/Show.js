import mongoose from "mongoose";

const showSchema = new mongoose.Schema(
  {
    movie: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true },
    theatre: {
      name: { type: String, required: [true, "Theatre name is required"], trim: true },
      city: { type: String, required: [true, "City is required"], trim: true }
    },
    screen: {
      name: { type: String, required: [true, "Screen name is required"], trim: true },
      rows: {
        type: Number,
        required: [true, "Number of rows is required"],
        min: [1, "At least 1 row"],
        max: [15, "At most 15 rows"]
      },
      seatsPerRow: {
        type: Number,
        required: [true, "Seats per row is required"],
        min: [1, "At least 1 seat per row"],
        max: [20, "At most 20 seats per row"]
      }
    },
    startTime: { type: Date, required: [true, "Show time is required"] },
    price: { type: Number, required: [true, "Price is required"], min: [1, "Price must be more than 0"] },
    bookedSeats: { type: [String], default: [] },
    theatreAdmin: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

showSchema.index({ movie: 1, startTime: 1 });
showSchema.index({ theatreAdmin: 1 });

export default mongoose.model("Show", showSchema);
