import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";

function SignupPage() {
  const usernameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string>("");
  const navigate = useNavigate();

  async function signup() {
    const newUser = {
      username: usernameRef.current!.value,
      email: emailRef.current!.value,
      password: passwordRef.current!.value,
    };

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });
      const data = await response.json();
      if (response.ok) {
        navigate("/"); // account made: go to the login page
      } else {
        setMessage("Sign up failed: " + JSON.stringify(data.detail));
      }
    } catch {
      setMessage("Cannot reach the server. Is FastAPI running?");
    }
  }

  return (
    <div className="page">
      <div className="card login">
        <h1>Sign up</h1>
        <input ref={usernameRef} placeholder="Username" />
        <input ref={emailRef} placeholder="Email" />
        <input ref={passwordRef} type="password" placeholder="Password" />
        <button onClick={signup}>Sign up</button>
        <p className="message">{message}</p>
        <p>
          Already have an account? <Link to="/">Log in</Link>
        </p>
      </div>
    </div>
  );
}

export default SignupPage;
