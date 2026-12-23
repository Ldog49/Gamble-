"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface UserOption {
  id: string;
  name: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [users, setUsers] = useState<UserOption[] | null>(null);
  const [newName, setNewName] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [passwordFor, setPasswordFor] = useState<UserOption | null>(null);
  const [password, setPassword] = useState("");

  useEffect(() => {
    fetch("/api/users")
      .then((res) => res.json())
      .then((data: UserOption[]) => setUsers(data))
      .catch(() => setError("Could not load users."));
  }, []);

  async function pickUser(user: UserOption, enteredPassword?: string) {
    setError(null);
    setBusyId(user.id);
    try {
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, password: enteredPassword }),
      });
      if (res.status === 401) {
        const data = await res.json().catch(() => ({}));
        if (data.passwordRequired) {
          setPasswordFor(user);
          setPassword("");
          setError(enteredPassword ? "Incorrect password." : null);
          setBusyId(null);
          return;
        }
      }
      if (!res.ok) throw new Error("Could not log in");
      router.push("/bets/week");
      router.refresh();
    } catch {
      setError("Something went wrong logging in. Try again.");
      setBusyId(null);
    }
  }

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    setError(null);
    setBusyId("new");
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (res.status === 403) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "You can't use that name.");
        setBusyId(null);
        return;
      }
      if (!res.ok) throw new Error("Could not create user");
      router.push("/bets/week");
      router.refresh();
    } catch {
      setError("Something went wrong creating that name. Try again.");
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center p-4">
      <div className="w-full max-w-sm py-6">
        <h1 className="flex items-center gap-1.5 text-xl font-bold tracking-tight">
          <span aria-hidden className="text-brand-text">
            ⚽
          </span>
          Gamble Gamble Gamble
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Who&apos;s this?</p>

        {error && (
          <p className="mt-3 rounded-lg bg-danger-subtle px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        <div className="mt-4">
          {users === null && (
            <p className="pb-4 text-sm text-muted-foreground">Loading…</p>
          )}
          {users?.length === 0 && (
            <p className="pb-4 text-sm text-muted-foreground">
              No one&apos;s here yet. Add yourself below.
            </p>
          )}
          {users?.map((user) =>
            passwordFor?.id === user.id ? (
              <form
                key={user.id}
                onSubmit={(e) => {
                  e.preventDefault();
                  pickUser(user, password);
                }}
                className="flex min-h-12 items-center gap-3 border-t border-border"
              >
                <span className="font-medium">{user.name}</span>
                <input
                  type="password"
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="min-w-0 flex-1 min-h-11 rounded-none border-b border-faint bg-transparent text-base outline-none placeholder:text-muted-foreground/70 focus:border-brand-text"
                />
                <button
                  type="submit"
                  disabled={busyId !== null || !password}
                  className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-foreground transition hover:bg-brand-strong disabled:opacity-50"
                >
                  Go
                </button>
              </form>
            ) : (
              <button
                key={user.id}
                onClick={() => pickUser(user)}
                disabled={busyId !== null}
                className="min-h-12 w-full cursor-pointer border-t border-border text-left font-medium transition hover:text-brand-text focus-visible:outline-2 focus-visible:outline-brand-text disabled:opacity-50"
              >
                {user.name}
                {busyId === user.id && (
                  <span className="ml-2 text-xs text-muted-foreground">signing in…</span>
                )}
              </button>
            )
          )}
        </div>

        <form onSubmit={createUser} className="flex gap-4 border-t border-border pt-5">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Your name"
            maxLength={40}
            className="min-w-0 flex-1 min-h-11 rounded-none border-b border-faint bg-transparent text-base outline-none placeholder:text-muted-foreground/70 focus:border-brand-text"
          />
          <button
            type="submit"
            disabled={busyId !== null || !newName.trim()}
            className="shrink-0 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-foreground transition hover:bg-brand-strong disabled:opacity-50"
          >
            {busyId === "new" ? "…" : "I'm new"}
          </button>
        </form>
      </div>
    </div>
  );
}
