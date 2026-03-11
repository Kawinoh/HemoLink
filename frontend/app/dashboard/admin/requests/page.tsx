"use client";

import { useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const result = await api.requests.list();
      setRequests(result as any[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load requests");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const approve = async (id: number) => {
    await api.requests.approve(id);
    await load();
  };

  const fulfill = async (id: number) => {
    await api.requests.fulfill(id);
    await load();
  };

  const reject = async (id: number) => {
    const reason = window.prompt("Rejection reason (optional):");
    await api.requests.reject(id, { reason: reason ?? undefined });
    await load();
  };

  return (
    <RoleGuard allowed={["ADMIN"]}>
      <Card title="Request Processing" subtitle="Approve, reject, and fulfill blood requests">
        {error ? (
          <p className="mb-3 rounded-xl bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>
        ) : null}
        <div className="space-y-3">
          {requests.map((request) => (
            <div
              key={request.id}
              className="rounded-xl border border-slate-200 bg-white p-4 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-slate-900">
                  Request #{request.id} {request.bloodGroup}
                  {request.rhFactor === "POSITIVE" ? "+" : "-"} x {request.quantity}
                </p>
                <div className="flex items-center gap-2">
                  <Badge tone={request.priority === "EMERGENCY" ? "danger" : "warning"}>
                    {request.priority}
                  </Badge>
                  <Badge
                    tone={
                      request.status === "FULFILLED"
                        ? "success"
                        : request.status === "REJECTED"
                          ? "danger"
                          : "info"
                    }
                  >
                    {request.status}
                  </Badge>
                </div>
              </div>

              <p className="mt-1 text-slate-600">
                Hospital: {request.hospital?.name ?? request.hospitalId} | Location:{" "}
                {request.location?.name ?? request.locationId}
              </p>

              {(request.status === "PENDING" || request.status === "APPROVED") && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {request.status === "PENDING" ? (
                    <Button variant="secondary" onClick={() => void approve(request.id)}>
                      Approve
                    </Button>
                  ) : null}
                  <Button variant="primary" onClick={() => void fulfill(request.id)}>
                    Fulfill
                  </Button>
                  <Button variant="danger" onClick={() => void reject(request.id)}>
                    Reject
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
    </RoleGuard>
  );
}
