INSERT INTO "shipments" (
  "tracking_no", "placed_date", "status_text", "status_tone", "current_step_index", "step_dates",
  "carrier", "last_update", "last_update_time", "last_location", "estimated_delivery",
  "timeline", "timeline_current_last", "items", "item_count", "order_total",
  "shipping_name", "shipping_addr", "shipping_phone", "payment_label", "payment_total"
) VALUES (
  '07362226', 'November 9, 2026', 'Shipped', 'current', 2, '["Nov 9","Nov 9","Nov 11","Nov 17"]'::jsonb,
  'Korea Post (EMS)',
  'Package is in transit with Korea Post (EMS) — on schedule for November 17 delivery',
  'Nov 12, 2026', 'In transit — international leg', 'November 17, 2026 (5 working days)',
  '[{"time":"Nov 9, 2026","title":"Order Placed","desc":"Your order has been received"},{"time":"Nov 10, 2026","title":"Order Confirmed","desc":"Preparing shipment with Korea Post (EMS)"},{"time":"Nov 11, 2026","title":"Shipped","desc":"Package has departed with Korea Post (EMS) — estimated 5 working days in transit"},{"time":"Nov 12, 2026","title":"In Transit","desc":"Package is in transit with Korea Post (EMS) — on schedule, estimated delivery November 17"}]'::jsonb,
  true,
  '[{"name":"Cheque","meta":"Qty: 1","price":"N/A","total":"N/A"}]'::jsonb,
  '1 item', 'Total: $0.00',
  'Alma Rodriguez', E'2610 Regal Wood Dr\nHouston, TX 77038', '', 'N/A', 'Total paid: $10,000'
) ON CONFLICT ("tracking_no") DO NOTHING;
