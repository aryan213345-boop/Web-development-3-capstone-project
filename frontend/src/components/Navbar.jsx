import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { dashboardPath, dashboardLabel } from "../roles.js";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="navbar">
      <Link to="/" className="logo">MovieTime</Link>
      <Link to="/">Movies</Link>
      {user && <Link to={dashboardPath[user.role]}>{dashboardLabel[user.role]}</Link>}
      {!user && <Link to="/login">Login</Link>}
      {!user && <Link to="/register">Register</Link>}
      {user && (
        <button className="btn btn-light logout" onClick={handleLogout}>
          Logout ({user.name})
        </button>
      )}
    </div>
  );
}

export default Navbar;
