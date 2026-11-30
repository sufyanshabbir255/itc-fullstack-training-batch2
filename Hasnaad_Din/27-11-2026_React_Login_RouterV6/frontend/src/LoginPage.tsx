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
    google.accounts.id.renderButton(googleButtonRef.current, {
      theme: "outline",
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
    <div className="page">
      <div className="card login">
        <h1>Login</h1>
        <input ref={usernameRef} placeholder="Username or email" />
        <input ref={passwordRef} type="password" placeholder="Password" />
        <button onClick={login}>Login</button>
        <p>or</p>
        <div ref={googleButtonRef}></div>
        <p className="message">{message}</p>
        <p>
          No account? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
