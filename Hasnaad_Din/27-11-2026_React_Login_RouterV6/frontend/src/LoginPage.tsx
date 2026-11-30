import { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";

// the Google script in index.html creates "google"; this tells TypeScript it exists
declare const google: any;

const GOOGLE_CLIENT_ID =
  "667974997716-9trju2m2pqbeqecqajntmmob35alqu6n.apps.googleusercontent.com";

function LoginPage() {
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState<string>("");
  const navigate = useNavigate();

  // after the page is drawn, ask Google to draw its button inside our div
  useEffect(() => {
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleGoogleLogin,
    });
    // size "medium" = always the plain "Sign in with Google" button (no personal name)
    google.accounts.id.renderButton(googleButtonRef.current, {
      theme: "outline",
      size: "medium",
      text: "signin_with",
    });
  }, []);

  function saveTokenAndGo(token: string) {
    localStorage.setItem("token", token);
    navigate("/tasks");
  }

  async function login() {
    const form = new URLSearchParams(); // /login expects form data, not JSON
    form.append("username", usernameRef.current!.value);
    form.append("password", passwordRef.current!.value);

    if (
      usernameRef.current!.value === "" ||
      passwordRef.current!.value === ""
    ) {
      setMessage("Please enter your username/email and password");
      return;
    }

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        body: form,
      });
      const data = await response.json();
      if (response.ok) {
        saveTokenAndGo(data.access_token);
      } else {
        setMessage(data.detail);
      }
    } catch {
      setMessage("Cannot reach the server. Is FastAPI running?");
    }
  }

  async function handleGoogleLogin(googleResponse: { credential: string }) {
    try {
      const response = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: googleResponse.credential }),
      });
      const data = await response.json();
      if (response.ok) {
        saveTokenAndGo(data.access_token);
      } else {
        setMessage(data.detail);
      }
    } catch {
      setMessage("Cannot reach the server. Is FastAPI running?");
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-side">
          <div className="logo">✓</div>

          <h2>TaskFlow</h2>

          <p>Plan your day, one task at a time.</p>

          <div className="sun"></div>
        </div>

        <div className="auth-form">
          <h1>
            Welcome to <span>TaskFlow</span>
          </h1>

          <p className="subtitle">Log in to see your tasks</p>

          <label>Username or email</label>

          <input ref={usernameRef} placeholder="e.g. joe or joe@example.com" />

          <label>Password</label>

          <input ref={passwordRef} type="password" />

          <button className="primary" onClick={login}>
            Log in
          </button>

          <p className="message">{message}</p>

          <p className="divider">or</p>

          <div className="google" ref={googleButtonRef}></div>

          <p className="switch">
            No account? <Link to="/signup">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
export default LoginPage;
