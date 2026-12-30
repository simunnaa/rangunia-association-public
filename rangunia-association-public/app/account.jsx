import { useState } from "react";
import { LockKeyhole, LogOut } from "lucide-react";
import { name } from "../lib/association.js";

async function send(action, body) {
  const response = await fetch("/api/auth/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Association": "1" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Please try again.");
}
export function SignIn({ error, refresh }) {
  const [warning, set] = useState(""),
    [busy, wait] = useState(false);
  async function login(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    set("");
    wait(true);
    try {
      await send("login", data);
      location.replace(
        location.pathname === "/admin/login"
          ? "/admin"
          : location.pathname + location.search,
      );
    } catch (e) {
      set(e.message);
      wait(false);
    }
  }
  return (
    <main className="access">
      <div className="admincard">
        <img src="/seal.webp" width="90" alt="" />
        <h1>Admin sign in</h1>
        <p>{name}</p>
        {error.status === 403 ? (
          <form className="credentials" onSubmit={login}>
            {location.search === "?updated" && (
              <p role="status">Your account was updated. Sign in again.</p>
            )}
            <label className="field">
              Username or email
              <input
                autoComplete="username"
                name="identifier"
                required
                maxLength={254}
              />
            </label>
            <label className="field">
              Password
              <input
                autoComplete="current-password"
                name="password"
                type="password"
                required
              />
            </label>
            {warning && (
              <div role="alert" className="error">
                {warning}
              </div>
            )}
            <button type="submit" disabled={busy} className="btn">
              <LockKeyhole />
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
        ) : (
          <>
            <p>{error.message}</p>
            <button onClick={refresh} className="btn">
              Try again
            </button>
          </>
        )}
        <a href="/" className="more">
          Return to website
        </a>
      </div>
    </main>
  );
}
export function Account({ user }) {
  const [problem, set] = useState(""),
    [busy, wait] = useState(false);
  async function perform(action, body = {}) {
    wait(true);
    set("");
    try {
      await send(action, body);
      location.replace(action === "logout" ? "/" : "/admin/login?updated");
    } catch (e) {
      set(e.message);
      wait(false);
    }
  }
  function update(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    if (body.newPassword !== body.confirm)
      return set("The new passwords do not match.");
    delete body.confirm;
    perform("profile", body);
  }
  return (
    <section className="admincard">
      <h2>{user.name}</h2>
      <p>
        {user.owner ? "Owner" : "Administrator"} · {user.email}
      </p>
      <div className="inline">
        <button
          className="btn outline"
          onClick={() => perform("logout")}
          disabled={busy}
        >
          <LogOut />
          Sign out
        </button>
        {user.owner && (
          <a className="btn outline" href="/admin/admins">
            Manage administrators
          </a>
        )}
      </div>
      <form className="credentials" onSubmit={update}>
        <h3>Account details</h3>
        <label className="field">
          Display name
          <input name="name" required defaultValue={user.name} />
        </label>
        <label className="field">
          Username
          <input
            name="username"
            required
            autoComplete="username"
            defaultValue={user.username}
          />
        </label>
        <label className="field">
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            defaultValue={user.email}
          />
        </label>
        <label className="field">
          New password (optional)
          <input
            type="password"
            autoComplete="new-password"
            minLength={12}
            name="newPassword"
            placeholder="At least 12 characters"
          />
        </label>
        <label className="field">
          Repeat new password
          <input type="password" autoComplete="new-password" name="confirm" />
        </label>
        <label className="field">
          Current password
          <input
            type="password"
            autoComplete="current-password"
            required
            name="currentPassword"
          />
        </label>
        <small>Saving changes signs you out on all devices.</small>
        {problem && (
          <div className="error" role="alert">
            {problem}
          </div>
        )}
        <button className="btn" disabled={busy}>
          {busy ? "Saving…" : "Save account"}
        </button>
      </form>
    </section>
  );
}
