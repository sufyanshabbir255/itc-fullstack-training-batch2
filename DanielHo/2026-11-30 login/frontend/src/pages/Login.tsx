import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { loginUser } from "../services/authApi";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();

  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    try {
      const data = await loginUser(
        email,
        password
      );

      console.log(
        "Login response:",
        data
      );

      console.log(
        "Access token:",
        data.access_token
      );

      login(data.access_token);

      navigate("/dashboard");
    } catch (error) {
      console.error(
        "Login error:",
        error
      );

      if (error instanceof Error) {
        alert(error.message);
      } else {
        alert("Login failed");
      }
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <h1>Login</h1>

        <input
          type="email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          placeholder="Email"
          required
        />

        <br />

        <input
          type="password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          placeholder="Password"
          required
        />

        <br />

        <button type="submit">
          Login
        </button>

        <p>
          Don't have an account?{" "}
          <Link to="/signup">
            Sign Up
          </Link>
        </p>
      </form>
    </div>
  );
}