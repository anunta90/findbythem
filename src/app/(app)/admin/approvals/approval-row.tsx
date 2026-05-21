"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { approveUserAction, rejectUserAction } from "@/modules/iam/admin-actions";
import type { ApprovalRequest } from "@/modules/iam/repo";

export function ApprovalRow({ request }: { request: ApprovalRequest }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handle(action: "approve" | "reject") {
    setError(null);
    startTransition(async () => {
      try {
        if (action === "approve") await approveUserAction({ userId: request.user_id });
        else await rejectUserAction({ userId: request.user_id });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Action failed");
      }
    });
  }

  return (
    <tr className="border-t">
      <td className="px-4 py-2">{request.profile?.display_name ?? request.user_id}</td>
      <td className="px-4 py-2 capitalize">{request.requested_role}</td>
      <td className="px-4 py-2 text-muted-foreground">
        {new Date(request.created_at).toLocaleString()}
      </td>
      <td className="px-4 py-2">
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="outline" disabled={isPending} onClick={() => handle("reject")}>
            Reject
          </Button>
          <Button size="sm" disabled={isPending} onClick={() => handle("approve")}>
            {isPending ? "…" : "Approve"}
          </Button>
        </div>
        {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
      </td>
    </tr>
  );
}
