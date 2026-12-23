"use client";

import { useState } from "react";

interface UserOption {
  id: string;
  name: string;
}

export default function AdminUsersList({ users: initialUsers }: { users: UserOption[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete(id: string) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Could not delete user");
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusyId(null);
      setConfirmingId(null);
    }
  }

  if (users.length === 0) {
    return <p className="text-sm text-muted-foreground">No users yet.</p>;
  }

  return (
    <div>
      {error && (
        <p className="mb-3 rounded-lg bg-danger-subtle px-3 py-2 text-sm text-danger">{error}</p>
      )}
      {users.map((user) => (
        <div
          key={user.id}
          className="flex min-h-12 items-center justify-between gap-3 border-t border-border"
        >
          <span className="min-w-0 font-medium">{user.name}</span>
          {confirmingId === user.id ? (
            <div className="flex shrink-0 gap-3">
              <button
                onClick={() => handleDelete(user.id)}
                disabled={busyId === user.id}
                className="min-h-11 cursor-pointer rounded-lg bg-danger-subtle px-3.5 text-sm font-medium text-danger disabled:opacity-50"
              >
                Confirm delete
              </button>
              <button
                onClick={() => setConfirmingId(null)}
                className="min-h-11 cursor-pointer px-1 text-sm font-medium text-muted-foreground transition hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmingId(user.id)}
              className="min-h-11 cursor-pointer px-1 text-sm font-medium text-danger transition hover:underline underline-offset-4"
            >
              Delete
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
