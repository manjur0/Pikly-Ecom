"use client";

import { useTransition } from "react";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteReviewAction,
  moderateReviewAction,
  toggleCustomerBlockAction,
  updateContactMessageStatusAction,
  updateReturnStatusAction,
} from "@/app/actions/admin-management";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { formatBDT, formatDate } from "@/lib/format";

export function CustomersTable({
  customers,
}: {
  customers: {
    id: string;
    full_name: string | null;
    phone: string | null;
    is_blocked: boolean;
    ordersCount: number;
    totalSpent: number;
    created_at: string;
  }[];
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Orders</TableHead>
            <TableHead>Total Spent</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {customers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="py-10 text-center text-xs text-muted-foreground">
                No customers registered yet.
              </TableCell>
            </TableRow>
          ) : (
            customers.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.full_name || "Customer"}</TableCell>
                <TableCell className="text-xs">{c.phone || "—"}</TableCell>
                <TableCell className="text-xs">{c.ordersCount}</TableCell>
                <TableCell className="font-medium">{formatBDT(c.totalSpent)}</TableCell>
                <TableCell>
                  <Badge variant={c.is_blocked ? "destructive" : "secondary"}>
                    {c.is_blocked ? "Blocked" : "Active"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        const res = await toggleCustomerBlockAction({
                          profileId: c.id,
                          isBlocked: !c.is_blocked,
                        });
                        if (res.error) toast.error(res.error);
                        else toast.success(res.message ?? "Updated");
                      })
                    }
                  >
                    {c.is_blocked ? "Unblock" : "Block"}
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export function ReviewsModerationTable({
  reviews,
}: {
  reviews: {
    id: string;
    productName: string;
    rating: number;
    body: string;
    status: "pending" | "approved" | "rejected";
    is_featured: boolean;
    created_at: string;
  }[];
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>Rating &amp; Review</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Featured</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reviews.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="py-10 text-center text-xs text-muted-foreground">
                No reviews to moderate yet.
              </TableCell>
            </TableRow>
          ) : (
            reviews.map((rev) => (
              <TableRow key={rev.id}>
                <TableCell className="text-xs font-medium">{rev.productName}</TableCell>
                <TableCell className="max-w-sm">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: rev.rating }, (_, i) => (
                      <Star key={i} className="size-3 fill-current" />
                    ))}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{rev.body}</p>
                </TableCell>
                <TableCell>
                  <Select
                    disabled={isPending}
                    value={rev.status}
                    onValueChange={(val) =>
                      startTransition(async () => {
                        const res = await moderateReviewAction({
                          reviewId: rev.id,
                          status: val as "pending" | "approved" | "rejected",
                        });
                        if (res.error) toast.error(res.error);
                        else toast.success(res.message ?? "Updated");
                      })
                    }
                  >
                    <SelectTrigger className="h-8 w-28 text-xs capitalize">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Button
                    type="button"
                    size="xs"
                    variant={rev.is_featured ? "default" : "outline"}
                    onClick={() =>
                      startTransition(async () => {
                        const res = await moderateReviewAction({
                          reviewId: rev.id,
                          isFeatured: !rev.is_featured,
                        });
                        if (res.error) toast.error(res.error);
                        else toast.success("Featured state updated");
                      })
                    }
                  >
                    {rev.is_featured ? "Featured" : "Feature"}
                  </Button>
                </TableCell>
                <TableCell className="text-right">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button type="button" variant="ghost" size="icon-xs" className="text-destructive">
                        <Trash2 className="size-3.5" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="bg-background">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete review?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This permanently removes this customer review.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() =>
                            startTransition(async () => {
                              const res = await deleteReviewAction(rev.id);
                              if (res.error) toast.error(res.error);
                              else toast.success("Deleted");
                            })
                          }
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export function ReturnsModerationTable({
  returns,
}: {
  returns: {
    id: string;
    itemName: string;
    unitPrice: number;
    reason: string;
    status: "requested" | "approved" | "rejected" | "completed";
    created_at: string;
  }[];
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
            <TableHead>Reason</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Restock</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {returns.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="py-10 text-center text-xs text-muted-foreground">
                No return requests found.
              </TableCell>
            </TableRow>
          ) : (
            returns.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <div className="text-xs font-medium">{r.itemName}</div>
                  <div className="text-xs text-muted-foreground">{formatBDT(r.unitPrice)}</div>
                </TableCell>
                <TableCell className="max-w-xs text-xs text-muted-foreground">{r.reason}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{formatDate(r.created_at)}</TableCell>
                <TableCell>
                  <Select
                    disabled={isPending}
                    value={r.status}
                    onValueChange={(val) =>
                      startTransition(async () => {
                        const res = await updateReturnStatusAction({
                          returnId: r.id,
                          status: val as "requested" | "approved" | "rejected" | "completed",
                        });
                        if (res.error) toast.error(res.error);
                        else toast.success(res.message ?? "Updated");
                      })
                    }
                  >
                    <SelectTrigger className="h-8 w-32 text-xs capitalize">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="requested">Requested</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-right">
                  {r.status !== "completed" && (
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(async () => {
                          const res = await updateReturnStatusAction({
                            returnId: r.id,
                            status: "completed",
                            restockItem: true,
                          });
                          if (res.error) toast.error(res.error);
                          else toast.success("Completed & restocked");
                        })
                      }
                    >
                      Complete + Restock
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export function MessagesInboxTable({
  messages,
}: {
  messages: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    subject: string;
    message: string;
    status: "unread" | "read" | "replied";
    created_at: string;
  }[];
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Sender</TableHead>
            <TableHead>Subject &amp; Message</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {messages.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="py-10 text-center text-xs text-muted-foreground">
                Inbox is empty.
              </TableCell>
            </TableRow>
          ) : (
            messages.map((m) => (
              <TableRow key={m.id}>
                <TableCell>
                  <div className="text-xs font-medium">
                    {m.first_name} {m.last_name}
                  </div>
                  <div className="text-xs text-muted-foreground">{m.email}</div>
                </TableCell>
                <TableCell className="max-w-md">
                  <div className="text-xs font-medium">{m.subject}</div>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{m.message}</p>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{formatDate(m.created_at)}</TableCell>
                <TableCell>
                  <Select
                    disabled={isPending}
                    value={m.status}
                    onValueChange={(val) =>
                      startTransition(async () => {
                        const res = await updateContactMessageStatusAction({
                          messageId: m.id,
                          status: val as "unread" | "read" | "replied",
                        });
                        if (res.error) toast.error(res.error);
                        else toast.success(res.message ?? "Updated");
                      })
                    }
                  >
                    <SelectTrigger className="h-8 w-28 text-xs capitalize">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unread">Unread</SelectItem>
                      <SelectItem value="read">Read</SelectItem>
                      <SelectItem value="replied">Replied</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
