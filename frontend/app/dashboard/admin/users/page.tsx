"use client";

import { useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

const roles = ["ADMIN", "DONOR", "HOSPITAL"];
const statuses = ["ACTIVE", "INACTIVE", "SUSPENDED"];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const load = async () => {
    const response = await api.users.list();
    setUsers(response as any[]);
  };

  useEffect(() => {
    void load();
  }, []);

  const updateUser = async (id: number, payload: any) => {
    setMessage(null);
    try {
      await api.users.update(id, payload);
      setMessage(`User #${id} updated.`);
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Update failed");
    }
  };

  return (
    <RoleGuard allowed={["ADMIN"]}>
      <Card title="User Management" subtitle="Role and account status administration">
        {message ? (
          <p className="mb-4 rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-700">
            {message}
          </p>
        ) : null}
        <div className="space-y-3">
          {users.map((user) => (
            <div
              key={user.id}
              className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-[2fr_1fr_1fr_auto]"
            >
              <div>
                <p className="font-semibold text-slate-900">{user.fullName}</p>
                <p className="text-sm text-slate-600">{user.email}</p>
              </div>

              <select
                className="rounded-xl border border-slate-300 px-3 py-2"
                value={user.role}
                onChange={(e) =>
                  setUsers((prev) =>
                    prev.map((item) =>
                      item.id === user.id ? { ...item, role: e.target.value } : item
                    )
                  )
                }
              >
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>

              <select
                className="rounded-xl border border-slate-300 px-3 py-2"
                value={user.status}
                onChange={(e) =>
                  setUsers((prev) =>
                    prev.map((item) =>
                      item.id === user.id ? { ...item, status: e.target.value } : item
                    )
                  )
                }
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <Button onClick={() => void updateUser(user.id, { role: user.role, status: user.status })}>
                Save
              </Button>

              <div className="md:col-span-4">
                <Badge tone={user.status === "ACTIVE" ? "success" : "warning"}>
                  {user.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </RoleGuard>
  );
}
