"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteShippingZoneAction,
  saveShippingZoneAction,
  saveStoreSettingsAction,
} from "@/app/actions/admin-management";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatBDT } from "@/lib/format";
import type { Database } from "@/types/database";

type SettingRow = Database["public"]["Tables"]["settings"]["Row"];
type ShippingZoneRow = Database["public"]["Tables"]["shipping_zones"]["Row"];

export function SettingsManager({
  settings,
  zones,
}: {
  settings: SettingRow[];
  zones: ShippingZoneRow[];
}) {
  const [isPending, startTransition] = useTransition();
  const [settingValues, setSettingValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(settings.map((s) => [s.key, JSON.stringify(s.value, null, 2)]))
  );

  const [zoneOpen, setZoneOpen] = useState(false);
  const [zoneId, setZoneId] = useState<string | undefined>(undefined);
  const [zoneName, setZoneName] = useState("");
  const [districtsText, setDistrictsText] = useState("");
  const [zoneFee, setZoneFee] = useState("80");
  const [zoneActive, setZoneActive] = useState(true);

  function saveZone(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveShippingZoneAction({
        id: zoneId,
        name: zoneName,
        districtsText,
        fee: Number(zoneFee) || 0,
        isActive: zoneActive,
      });
      if (res.error) toast.error(res.error);
      else {
        toast.success(res.message ?? "Zone saved");
        setZoneOpen(false);
      }
    });
  }

  return (
    <div className="space-y-8">
      {/* Shipping Zones */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-xl font-medium">Delivery Zones (BDT)</h2>
            <p className="text-xs text-muted-foreground">
              Manage Inside/Outside Dhaka shipping charges.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setZoneId(undefined);
              setZoneName("");
              setDistrictsText("");
              setZoneFee("150");
              setZoneActive(true);
              setZoneOpen(true);
            }}
          >
            <Plus className="mr-1.5 size-3.5" />
            Add zone
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {zones.map((z) => (
            <div key={z.id} className="rounded-2xl bg-white p-5 ring-1 ring-border">
              <div className="flex items-center justify-between">
                <div className="font-heading text-lg font-medium">{z.name}</div>
                <Badge className="bg-black text-white">{formatBDT(Number(z.fee))}</Badge>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Districts: {z.districts.join(", ") || "All"}
              </p>
              <div className="mt-4 flex gap-2">
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => {
                    setZoneId(z.id);
                    setZoneName(z.name);
                    setDistrictsText(z.districts.join(", "));
                    setZoneFee(String(z.fee));
                    setZoneActive(z.is_active);
                    setZoneOpen(true);
                  }}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() =>
                    startTransition(async () => {
                      const res = await deleteShippingZoneAction(z.id);
                      if (res.error) toast.error(res.error);
                      else toast.success("Zone deleted");
                    })
                  }
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Store & Courier Settings */}
      <section className="space-y-4">
        <h2 className="font-heading text-xl font-medium">
          Store, Payment &amp; Courier Configuration
        </h2>
        {settings.map((setting) => (
          <div key={setting.id} className="rounded-2xl bg-white p-5 ring-1 ring-border">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="font-heading text-base font-medium">{setting.key}</span>
                <Badge variant="outline" className="text-[10px]">
                  {setting.is_public ? "Public" : "Admin only"}
                </Badge>
              </div>
              <Button
                type="button"
                size="sm"
                disabled={isPending}
                onClick={() =>
                  startTransition(async () => {
                    const res = await saveStoreSettingsAction({
                      key: setting.key,
                      valueJson: settingValues[setting.key] ?? "{}",
                      isPublic: setting.is_public,
                    });
                    if (res.error) toast.error(res.error);
                    else toast.success(res.message ?? "Saved");
                  })
                }
              >
                Save {setting.key}
              </Button>
            </div>
            <Textarea
              rows={4}
              value={settingValues[setting.key] ?? "{}"}
              onChange={(e) =>
                setSettingValues((prev) => ({ ...prev, [setting.key]: e.target.value }))
              }
              className="mt-3 bg-background font-mono text-xs"
            />
          </div>
        ))}
      </section>

      <Dialog open={zoneOpen} onOpenChange={setZoneOpen}>
        <DialogContent className="bg-background">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              {zoneId ? "Edit Delivery Zone" : "New Delivery Zone"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={saveZone} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Zone Name</Label>
              <Input value={zoneName} onChange={(e) => setZoneName(e.target.value)} className="bg-white" required />
            </div>
            <div className="space-y-1.5">
              <Label>Districts (comma separated)</Label>
              <Input value={districtsText} onChange={(e) => setDistrictsText(e.target.value)} placeholder="Dhaka, Gazipur" className="bg-white" required />
            </div>
            <div className="space-y-1.5">
              <Label>Delivery Fee (BDT)</Label>
              <Input type="number" min={0} value={zoneFee} onChange={(e) => setZoneFee(e.target.value)} className="bg-white" required />
            </div>
            <Label className="flex items-center gap-2 text-xs">
              <Checkbox checked={zoneActive} onCheckedChange={(c) => setZoneActive(Boolean(c))} />
              <span>Active</span>
            </Label>
            <Button type="submit" disabled={isPending} className="w-full">
              Save zone
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
