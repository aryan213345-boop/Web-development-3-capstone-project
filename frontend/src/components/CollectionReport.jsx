import { useState, useEffect } from "react";
import { get } from "../api.js";
import { formatTime } from "../format.js";

function CollectionReport() {
  const [report, setReport] = useState({ byMovie: [], byShow: [] });
  const [error, setError] = useState("");

  useEffect(() => {
    const loadReport = async () => {
      try {
        setReport(await get("/reports/collection"));
      } catch (err) {
        setError(err.message);
      }
    };
    loadReport();
  }, []);

  const total = report.byMovie.reduce((sum, m) => sum + m.revenue, 0);

  return (
    <div>
      <h2>Collection Report</h2>
      {error && <p className="error">{error}</p>}

      <h3>Per movie</h3>
      {report.byMovie.length === 0 ? (
        <p className="muted">No bookings yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Movie</th>
              <th>Bookings</th>
              <th>Tickets</th>
              <th>Collection (Rs)</th>
            </tr>
          </thead>
          <tbody>
            {report.byMovie.map((m) => (
              <tr key={m.movieId}>
                <td>{m.title}</td>
                <td>{m.bookings}</td>
                <td>{m.tickets}</td>
                <td>{m.revenue}</td>
              </tr>
            ))}
            <tr>
              <th colSpan="3">Total</th>
              <th>{total}</th>
            </tr>
          </tbody>
        </table>
      )}

      <h3>Per show</h3>
      {report.byShow.length === 0 ? (
        <p className="muted">No bookings yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Movie</th>
              <th>Theatre</th>
              <th>Show time</th>
              <th>Tickets</th>
              <th>Collection (Rs)</th>
            </tr>
          </thead>
          <tbody>
            {report.byShow.map((s) => (
              <tr key={s.showId}>
                <td>{s.movie}</td>
                <td>
                  {s.theatre}, {s.city} ({s.screen})
                </td>
                <td>{formatTime(s.startTime)}</td>
                <td>{s.tickets}</td>
                <td>{s.revenue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default CollectionReport;
