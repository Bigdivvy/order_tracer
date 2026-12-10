import type { Config, Context } from "@netlify/functions";
import { asc, eq } from "drizzle-orm";
import { timingSafeEqual } from "node:crypto";
import { db } from "../../db/index.js";
import { shipments, type OrderItem, type TimelineEvent } from "../../db/schema.js";

function authorized(req: Request): boolean {
  const expected = process.env.ADMIN_PASSWORD || "";
  const header = req.headers.get("authorization") || "";
  const given = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

const str = (v: unknown) => (v == null ? "" : String(v));

function clean(body: any) {
  const timeline: TimelineEvent[] = Array.isArray(body.timeline)
    ? body.timeline.map((t: any) => ({ time: str(t?.time), title: str(t?.title), desc: str(t?.desc) }))
    : [];
  const items: OrderItem[] = Array.isArray(body.items)
    ? body.items.map((i: any) => ({ name: str(i?.name), meta: str(i?.meta), price: str(i?.price), total: str(i?.total) }))
    : [];
  const stepDates: string[] = Array.isArray(body.stepDates) ? body.stepDates.slice(0, 4).map(str) : [];
  const step = Number.parseInt(body.currentStepIndex, 10);
  return {
    trackingNo: str(body.trackingNo).trim(),
    placedDate: str(body.placedDate),
    statusText: str(body.statusText),
    statusTone: body.statusTone === "good" ? "good" : "current",
    currentStepIndex: Number.isFinite(step) ? Math.min(Math.max(step, 0), 3) : 0,
    stepDates,
    carrier: str(body.carrier),
    lastUpdate: str(body.lastUpdate),
    lastUpdateTime: str(body.lastUpdateTime),
    lastLocation: str(body.lastLocation),
    estimatedDelivery: str(body.estimatedDelivery),
    timeline,
    timelineCurrentLast: Boolean(body.timelineCurrentLast),
    items,
    itemCount: str(body.itemCount),
    orderTotal: str(body.orderTotal),
    shippingName: str(body.shippingName),
    shippingAddr: str(body.shippingAddr),
    shippingPhone: str(body.shippingPhone),
    paymentLabel: str(body.paymentLabel),
    paymentTotal: str(body.paymentTotal),
  };
}

const isUniqueViolation = (e: any) => e?.code === "23505" || e?.cause?.code === "23505";

export default async (req: Request, context: Context) => {
  if (!process.env.ADMIN_PASSWORD) {
    return Response.json({ error: "Admin password is not configured on this site" }, { status: 503 });
  }
  if (!authorized(req)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const trackingNo = context.params.trackingNo ? decodeURIComponent(context.params.trackingNo) : "";

  try {
    if (req.method === "GET") {
      if (trackingNo) {
        const [row] = await db.select().from(shipments).where(eq(shipments.trackingNo, trackingNo)).limit(1);
        return row ? Response.json(row) : Response.json({ error: "Not found" }, { status: 404 });
      }
      const rows = await db.select().from(shipments).orderBy(asc(shipments.trackingNo));
      return Response.json(rows);
    }

    if (req.method === "POST" && !trackingNo) {
      const data = clean(await req.json());
      if (!data.trackingNo) return Response.json({ error: "Tracking ID is required" }, { status: 400 });
      const [row] = await db.insert(shipments).values(data).returning();
      return Response.json(row, { status: 201 });
    }

    if (req.method === "PUT" && trackingNo) {
      const data = clean(await req.json());
      if (!data.trackingNo) return Response.json({ error: "Tracking ID is required" }, { status: 400 });
      const [row] = await db
        .update(shipments)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(shipments.trackingNo, trackingNo))
        .returning();
      return row ? Response.json(row) : Response.json({ error: "Not found" }, { status: 404 });
    }

    if (req.method === "DELETE" && trackingNo) {
      const [row] = await db.delete(shipments).where(eq(shipments.trackingNo, trackingNo)).returning();
      return row ? Response.json({ ok: true }) : Response.json({ error: "Not found" }, { status: 404 });
    }
  } catch (e) {
    if (isUniqueViolation(e)) {
      return Response.json({ error: "A shipment with that tracking ID already exists" }, { status: 409 });
    }
    console.error(e);
    return Response.json({ error: "Server error" }, { status: 500 });
  }

  return Response.json({ error: "Method not allowed" }, { status: 405 });
};

export const config: Config = {
  path: ["/api/admin/shipments", "/api/admin/shipments/:trackingNo"],
};
