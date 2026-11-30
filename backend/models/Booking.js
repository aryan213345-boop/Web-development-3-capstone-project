import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    show: { type: mongoose.Schema.Types.ObjectId, ref: "Show", required: true },
    movie: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true },
    theatreAdmin: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    seats: { type: [String], required: true },
    totalAmount: { type: Number, required: true },
    ticketCode: { type: String, required: true, unique: true },
    status: { type: String, enum: ["booked", "cancelled"], default: "booked" }
  },
  { timestamps: true }
);

bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ status: 1, theatreAdmin: 1 });

export default mongoose.model("Booking", bookingSchema);
