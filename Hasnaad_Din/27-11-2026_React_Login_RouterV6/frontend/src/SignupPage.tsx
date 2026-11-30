import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";

// one message per box; empty means "no problem"
type Errors = {
  fullName: string;
  username: string;
  email: string;
  password: string;
  confirm: string;
};

const noErrors: Errors = {
  fullName: "",
  username: "",
  email: "",
  password: "",
  confirm: "",
};

function SignupPage() {
  const fullNameRef = useRef<HTMLInputElement>(null);
  const usernameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Errors>(noErrors);
  const [message, setMessage] = useState<string>("");
  const navigate = useNavigate();

  // check every box; return the list of problems
  function validate(
    fullName: string,
    username: string,
    email: string,
    password: string,
    confirm: string,
  ): Errors {
    const found: Errors = { ...noErrors };

    if (fullName === "") found.fullName = "Please enter your name";
    else if (fullName.length < 2)
      found.fullName = "Name must be at least 2 characters";

    if (username === "") found.username = "Please choose a username";
    else if (username.length < 4)
      found.username = "Username must be at least 4 characters";
    else if (!/^[A-Za-z0-9_]+$/.test(username))
      found.username = "Only letters, numbers and _";

    if (email === "") found.email = "Please enter your email";
    else if (!email.includes("@") || !email.includes("."))
      found.email = "Please enter a valid email";

    if (password === "") found.password = "Please choose a password";
    else if (password.length < 8) found.password = "At least 8 characters";
    else if (!/[A-Z]/.test(password))
      found.password = "Add an uppercase letter";
    else if (!/[a-z]/.test(password)) found.password = "Add a lowercase letter";
    else if (!/[0-9]/.test(password)) found.password = "Add a number";
    else if (!/[^A-Za-z0-9]/.test(password))
      found.password = "Add a special character, e.g. ! @ #";

    if (confirm === "") found.confirm = "Please type your password again";
    else if (confirm !== password) found.confirm = "Passwords do not match";

    return found;
  }

  async function signup() {
    const fullName = fullNameRef.current!.value.trim();
    const username = usernameRef.current!.value.trim();
    const email = emailRef.current!.value.trim();
    const password = passwordRef.current!.value;
    const confirm = confirmRef.current!.value;

    const found = validate(fullName, username, email, password, confirm);
    setErrors(found);
    setMessage("");

    // any message at all? then stop here and don't call the server
    const hasErrors = Object.values(found).some((text) => text !== "");
    if (hasErrors) return;

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          username: username,
          email: email,
          password: password,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        navigate("/"); // account made: go to the login page
      } else if (typeof data.detail === "string") {
        setMessage(data.detail); // e.g. "Username or email already used"
      } else {
        setMessage("Please check your details and try again");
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
          <h1>Create your account</h1>
          <p className="subtitle">It only takes a minute</p>

          <label>Full name</label>
          <input ref={fullNameRef} placeholder="e.g. Hasnaad Din" />
          <p className="field-error">{errors.fullName}</p>

          <label>Username</label>
          <input ref={usernameRef} placeholder="At least 4 characters" />
          <p className="field-error">{errors.username}</p>

          <label>Email</label>
          <input ref={emailRef} placeholder="you@example.com" />
          <p className="field-error">{errors.email}</p>

          <label>Password</label>
          <input ref={passwordRef} type="password" />
          <p className="hint">
            At least 8 characters, with an uppercase letter, a lowercase letter,
            a number and a special character (e.g. ! @ #)
          </p>
          <p className="field-error">{errors.password}</p>

          <label>Confirm password</label>
          <input ref={confirmRef} type="password" />
          <p className="field-error">{errors.confirm}</p>

          <button className="primary" onClick={signup}>
            Sign up
          </button>
          <p className="message">{message}</p>
          <p className="switch">
            Already have an account? <Link to="/">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default SignupPage;
