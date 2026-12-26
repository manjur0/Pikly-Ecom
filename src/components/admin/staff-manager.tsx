"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { updateStaffRoleAction } from "@/app/actions/admin-management";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import type { Database, UserRole } from "@/types/database";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type AuditRow = Database["public"]["Tables"]["audit_logs"]["Row"];

export function StaffManager({
  profiles,
  auditLogs,
}: {
  profiles: ProfileRow[];
  auditLogs: AuditRow[];
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-8">
      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {profiles.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">
                  {p.full_name || p.user_id.slice(0, 8)}
                </TableCell>
                <TableCell className="text-xs">{p.phone || "—"}</TableCell>
                <TableCell>
                  <Select
                    disabled={isPending}
                    value={p.role}
                    onValueChange={(val) =>
                      startTransition(async () => {
                        const res = await updateStaffRoleAction({
                          profileId: p.id,
                          role: val as UserRole,
                        });
                        if (res.error) toast.error(res.error);
                        else toast.success(res.message ?? "Role updated");
                      })
                    }
                  >
                    <SelectTrigger className="h-8 w-28 text-xs capitalize">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="customer">Customer</SelectItem>
                      <SelectItem value="staff">Staff</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatDate(p.created_at)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="space-y-3">
        <h2 className="font-heading text-xl font-medium">Audit Activity Log</h2>
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="py-8 text-center text-xs text-muted-foreground">
                    No audit activity recorded yet.
                  </TableCell>
                </TableRow>
              ) : (
                auditLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <Badge variant="secondary" className="font-mono text-[11px]">
                        {log.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {log.entity} {log.entity_id ? `(${log.entity_id.slice(0, 8)})` : ""}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDate(log.created_at)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
