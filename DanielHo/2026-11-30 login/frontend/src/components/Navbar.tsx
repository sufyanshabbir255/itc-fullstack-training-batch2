import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const {
    logout,
    token,
  } = useAuth();

  return (
    <nav>
      <Link to="/dashboard">
        Dashboard
      </Link>

      {" | "}

      <Link to="/profile">
        Profile
      </Link>

      {" | "}

      {token && (
        <button
          onClick={logout}
        >
          Logout
        </button>
      )}
    </nav>
  );
}