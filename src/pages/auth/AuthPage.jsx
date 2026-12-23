import { useState } from "react";
import { loginUser, registerUser } from "../../api/auth";
import desk from "../landing/images/desk.svg";
import "./AuthPage.css";

const ROLES = [
  { id: "mentee", label: "I want help from a senior" },
  { id: "mentor", label: "I want to help juniors" },
];

export default function AuthPage({ startAsMentor = false, isBooking = false, onSignedIn }) {
  const [isNew, setIsNew] = useState(startAsMentor);
  const [role, setRole] = useState(startAsMentor ? "mentor" : "mentee");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const updateField = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const switchForm = () => {
    setIsNew(!isNew);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSending(true);

    try {
      if (isNew) await registerUser({ ...form, role });
      const user = await loginUser({ email: form.email, password: form.password });
      onSignedIn(user, isNew);
    } catch (err) {
      // Errors from our server have a status. Without one, we never reached it.
      setError(err.status ? err.message : "We can’t reach the server. Please try again in a minute.");
      setSending(false);
    }
  };

  let intro = "Sign in to book sessions and see the ones you have coming up.";
  if (isNew) intro = "It takes about a minute.";
  if (isBooking) intro = "Your booking is waiting. You’ll go straight back to it.";

  return (
    <main className="auth">
      <div className="auth-form">
        <h1>{isNew ? "Create your account" : "Welcome back"}</h1>
        <p className="auth-intro">{intro}</p>

        <form onSubmit={handleSubmit}>
          {isNew && (
            <>
              <fieldset>
                <legend>What brings you here?</legend>
                {ROLES.map((option) => (
                  <label key={option.id} className="auth-role">
                    <input
                      type="radio"
                      name="role"
                      checked={role === option.id}
                      onChange={() => setRole(option.id)}
                    />
                    {option.label}
                  </label>
                ))}
              </fieldset>

              <label>
                Full name
                <input
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  autoComplete="name"
                  maxLength={80}
                  required
                />
              </label>
            </>
          )}

          <label>
            Email
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              autoComplete="email"
              required
            />
          </label>

          <label>
            {isNew ? "Password, at least 8 characters" : "Password"}
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={updateField}
              autoComplete={isNew ? "new-password" : "current-password"}
              minLength={isNew ? 8 : undefined}
              required
            />
          </label>

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button className="auth-submit" disabled={sending}>
            {sending ? "One moment…" : isNew ? "Create account" : "Sign in"}
          </button>
        </form>

        <p className="auth-switch">
          {isNew ? "Already have an account?" : "New to HelpHive?"}{" "}
          <button type="button" onClick={switchForm}>
            {isNew ? "Sign in" : "Create an account"}
          </button>
        </p>
      </div>

      <img src={desk} width="640" height="440" alt="" />
    </main>
  );
}
