import type { Config, Context } from "@netlify/functions";
import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { shipments } from "../../db/schema.js";

export default async (_req: Request, context: Context) => {
  const trackingNo = decodeURIComponent(context.params.trackingNo || "").trim();
  if (!trackingNo) return Response.json({ error: "Tracking ID is required" }, { status: 400 });

  const [row] = await db.select().from(shipments).where(eq(shipments.trackingNo, trackingNo)).limit(1);
  if (!row) return Response.json({ error: "No shipment found for that tracking ID" }, { status: 404 });

  const { id, createdAt, updatedAt, ...publicData } = row;
  return Response.json(publicData, { headers: { "Cache-Control": "no-store" } });
};

export const config: Config = {
  path: "/api/track/:trackingNo",
  method: "GET",
};
