import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

const emailRegex =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Signup() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  async function signup() {
    // Email validation
    if (!emailRegex.test(email)) {
      alert("Please enter a valid email address");
    return;
}
    // Password length
    if (password.length < 8) {
      alert(
        "Password must be at least 8 characters long"
      );
      return;
    }

    // Password uppercase check
    if (!/[A-Z]/.test(password)) {
      alert(
        "Password must contain at least one uppercase letter"
      );
      return;
    }

    // Password special character check
    if (
      !/[!@#$%^&*(),.?":{}|<>]/.test(
        password
      )
    ) {
      alert(
        "Password must contain at least one special character"
      );
      return;
    }

    // Password confirmation
    if (
      password !== confirmPassword
    ) {
      alert(
        "Passwords do not match"
      );
      return;
    }

    try {
      const response =
        await fetch(
          "http://localhost:8000/auth/signup",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              username,
              email,
              password,
            }),
          }
        );

      if (!response.ok) {
        throw new Error(
          "Signup failed"
        );
      }

      alert(
        "Account created successfully"
      );

      navigate("/login");
    } catch (error) {
      console.error(error);

      alert(
        "Unable to create account"
      );
    }
  }

  return (
    <div>
      <h1>Signup</h1>

      <input
        placeholder="Username"
        value={username}
        onChange={(e) =>
          setUsername(e.target.value)
        }
      />

      <br />

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) =>
          setEmail(e.target.value)
        }
      />

      <br />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) =>
          setPassword(e.target.value)
        }
      />

      <br />

      <input
        type="password"
        placeholder="Confirm Password"
        value={confirmPassword}
        onChange={(e) =>
          setConfirmPassword(
            e.target.value
          )
        }
      />

      <br />

      <button onClick={signup}>
        Signup
      </button>

      <p>
        Have an account?{" "}
        <Link to="/login">
          Login
        </Link>
      </p>
    </div>
  );
}