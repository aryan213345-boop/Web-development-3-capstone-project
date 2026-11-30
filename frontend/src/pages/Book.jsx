import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { get, post, SOCKET_URL } from "../api.js";
import { formatTime } from "../format.js";

function Book() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const socketRef = useRef(null);
  const [show, setShow] = useState(null);
  const [booked, setBooked] = useState([]);
  const [lockedByOthers, setLockedByOthers] = useState([]);
  const [mine, setMine] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let socket = null;

    const start = async () => {
      try {
        const data = await get("/shows/" + showId);
        await get("/auth/me");
        if (cancelled) return;

        setShow(data);
        setBooked(data.bookedSeats);

        socket = io(SOCKET_URL, { auth: { token: localStorage.getItem("accessToken") } });
        socketRef.current = socket;

        socket.on("locks", (seats) => setLockedByOthers(seats));
        socket.on("seat-locked", ({ seat }) =>
          setLockedByOthers((prev) => (prev.includes(seat) ? prev : [...prev, seat]))
        );
        socket.on("seat-unlocked", ({ seat }) =>
          setLockedByOthers((prev) => prev.filter((s) => s !== seat))
        );
        socket.on("seat-booked", ({ seats }) => {
          setBooked((prev) => [...prev, ...seats]);
          setLockedByOthers((prev) => prev.filter((s) => !seats.includes(s)));
        });
        socket.on("seat-freed", ({ seats }) =>
          setBooked((prev) => prev.filter((s) => !seats.includes(s)))
        );
        socket.on("lock-expired", ({ seat }) => {
          setMine((prev) => prev.filter((s) => s !== seat));
          setError("Your hold on seat " + seat + " expired");
        });
        socket.on("connect_error", (err) => setError(err.message));

        socket.emit("join-show", showId);
      } catch (err) {
        setError(err.message);
      }
    };

    start();

    return () => {
      cancelled = true;
      if (socket) socket.disconnect();
    };
  }, [showId]);

  const toggleSeat = (seat) => {
    const socket = socketRef.current;
    if (!socket || booked.includes(seat) || lockedByOthers.includes(seat)) return;

    setError("");

    if (mine.includes(seat)) {
      socket.emit("unlock-seat", { showId, seat });
      setMine(mine.filter((s) => s !== seat));
    } else {
      socket.emit("lock-seat", { showId, seat }, (res) => {
        if (res.ok) {
          setMine((prev) => [...prev, seat]);
        } else {
          setError(res.message);
        }
      });
    }
  };

  const confirmBooking = async () => {
    setError("");
    try {
      await post("/bookings", { showId, seats: mine });
      navigate("/bookings");
    } catch (err) {
      setError(err.message);
      const data = await get("/shows/" + showId);
      setBooked(data.bookedSeats);
      setMine([]);
    }
  };

  if (!show) {
    return error ? <p className="error">{error}</p> : <p>Loading...</p>;
  }

  const rows = [];
  for (let r = 0; r < show.screen.rows; r++) {
    const letter = String.fromCharCode(65 + r);
    const seats = [];
    for (let c = 1; c <= show.screen.seatsPerRow; c++) {
      seats.push(letter + c);
    }
    rows.push({ letter, seats });
  }

  const seatStatus = (seat) => {
    if (booked.includes(seat)) return "booked";
    if (mine.includes(seat)) return "mine";
    if (lockedByOthers.includes(seat)) return "locked";
    return "free";
  };

  return (
    <div>
      <h2>{show.movie.title}</h2>
      <p className="muted">
        {show.theatre.name}, {show.theatre.city} | {show.screen.name} | {formatTime(show.startTime)}
      </p>

      {error && <p className="error">{error}</p>}

      <div className="seat-page">
        <div className="seat-area">
          <div className="screen-bar">SCREEN</div>
          {rows.map((row) => (
            <div className="seat-row" key={row.letter}>
              <span className="row-label">{row.letter}</span>
              {row.seats.map((seat, index) => (
                <button
                  key={seat}
                  className={"seat " + seatStatus(seat)}
                  onClick={() => toggleSeat(seat)}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          ))}
          <div className="legend">
            <span>Available</span>
            <span className="l-mine">Yours</span>
            <span className="l-locked">Held by others</span>
            <span className="l-booked">Booked</span>
          </div>
        </div>

        <div className="card summary">
          <h3>Your selection</h3>
          <p>{mine.length === 0 ? "No seats selected" : mine.join(", ")}</p>
          <p>Price: Rs {show.price} per seat</p>
          <p>
            <b>Total: Rs {show.price * mine.length}</b>
          </p>
          <p className="muted">Seats you pick are held for 5 minutes.</p>
          <button className="btn" onClick={confirmBooking} disabled={mine.length === 0}>
            Confirm Booking
          </button>
        </div>
      </div>
    </div>
  );
}

export default Book;
