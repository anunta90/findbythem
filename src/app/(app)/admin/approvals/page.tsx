import { listPendingApprovals } from "@/modules/iam/repo";
import { ApprovalRow } from "./approval-row";

export const metadata = { title: "Approvals · findthem" };

export default async function ApprovalsPage() {
  const requests = await listPendingApprovals();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pending approvals</h1>
        <p className="text-sm text-muted-foreground">
          Investor sign-ups awaiting review. Approving grants the user access to discovery and portfolio.
        </p>
      </div>

      {requests.length === 0 ? (
        <p className="text-sm text-muted-foreground">No pending requests.</p>
      ) : (
        <div className="overflow-hidden rounded-md border">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left">
              <tr>
                <th className="px-4 py-2 font-medium">Name</th>
                <th className="px-4 py-2 font-medium">Requested role</th>
                <th className="px-4 py-2 font-medium">Requested at</th>
                <th className="px-4 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <ApprovalRow key={req.id} request={req} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
