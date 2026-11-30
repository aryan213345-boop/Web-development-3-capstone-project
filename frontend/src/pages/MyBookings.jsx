import { useState, useEffect } from "react";
import { get, put } from "../api.js";
import { formatTime } from "../format.js";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");

  const loadBookings = async () => {
    try {
      setBookings(await get("/bookings/mine"));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const cancelBooking = async (id) => {
    if (window.confirm("Cancel this booking?")) {
      setError("");
      try {
        await put("/bookings/" + id + "/cancel", {});
        loadBookings();
      } catch (err) {
        setError(err.message);
      }
    }
  };

  return (
    <div>
      <h2>My Bookings</h2>
      {error && <p className="error">{error}</p>}
      {bookings.length === 0 && <p className="muted">You have not booked any tickets yet.</p>}

      {bookings.map((b) => (
        <div className="card" key={b._id}>
          <h3>{b.movie?.title}</h3>
          {b.show && (
            <p>
              {b.show.theatre.name}, {b.show.theatre.city} | {b.show.screen.name} |{" "}
              {formatTime(b.show.startTime)}
            </p>
          )}
          <p>Seats: {b.seats.join(", ")}</p>
          <p>Total paid: Rs {b.totalAmount}</p>
          <p>
            Ticket code: <span className="ticket">{b.ticketCode}</span>
          </p>
          <p>
            <span className={"tag tag-" + b.status}>{b.status}</span>
          </p>
          {b.status === "booked" && (
            <button className="btn btn-light" onClick={() => cancelBooking(b._id)}>
              Cancel Booking
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export default MyBookings;
