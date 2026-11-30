import { Link } from "react-router-dom";

function MovieCard({ movie }) {
  return (
    <div className="movie-card">
      {movie.poster ? (
        <img className="poster" src={movie.poster} alt={movie.title} />
      ) : (
        <div className="poster poster-empty" data-genre={movie.genre}>
          <span className="poster-initial">{movie.title.charAt(0)}</span>
          <span className="poster-caption">A MOVIETIME PICK</span>
        </div>
      )}
      <div className="movie-info">
        <div className="movie-meta">
          <span className="movie-genre">{movie.genre}</span>
          <span>{movie.duration} min</span>
        </div>
        <h3>{movie.title}</h3>
        <p className="muted movie-language">{movie.language}</p>
        <Link className="movie-link" to={"/movie/" + movie._id}>
          View showtimes <span aria-hidden="true">&gt;</span>
        </Link>
      </div>
    </div>
  );
}

export default MovieCard;
