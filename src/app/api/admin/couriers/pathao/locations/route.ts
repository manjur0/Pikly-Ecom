import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import {
  fetchPathaoAreas,
  fetchPathaoCities,
  fetchPathaoZones,
} from "@/lib/couriers/pathao";

export async function GET(request: NextRequest) {
  const session = await getCurrentUser().catch(() => null);
  if (
    !session ||
    session.profile.is_blocked ||
    (session.profile.role !== "staff" && session.profile.role !== "admin")
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cityIdParam = request.nextUrl.searchParams.get("cityId");
  const zoneIdParam = request.nextUrl.searchParams.get("zoneId");

  try {
    if (zoneIdParam) {
      const areas = await fetchPathaoAreas(Number(zoneIdParam));
      return NextResponse.json({ areas });
    }
    if (cityIdParam) {
      const zones = await fetchPathaoZones(Number(cityIdParam));
      return NextResponse.json({ zones });
    }
    const cities = await fetchPathaoCities();
    return NextResponse.json({ cities });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not load Pathao locations.",
      },
      { status: 400 }
    );
  }
}
