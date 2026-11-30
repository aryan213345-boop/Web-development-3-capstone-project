import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { post } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { homePath } from "../roles.js";

function Register() {
  const { saveLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "user" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await post("/auth/register", form);
      saveLogin(data);
      navigate(homePath(data.user.role));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>Register</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Name</label>
          <input name="name" value={form.name} onChange={handleChange} />
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" name="email" value={form.email} onChange={handleChange} />
        </div>
        <div className="field">
          <label>Password</label>
          <input type="password" name="password" value={form.password} onChange={handleChange} />
        </div>
        <div className="field">
          <label>I am a</label>
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="user">Movie goer</option>
            <option value="theatreAdmin">Theatre admin</option>
          </select>
        </div>
        <button className="btn" type="submit">Register</button>
      </form>
    </div>
  );
}

export default Register;
