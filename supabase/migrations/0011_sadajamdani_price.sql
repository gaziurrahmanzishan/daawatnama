-- New VIP design "sadajamdani" (Ivory Jamdani, the light version of the তাঁতঘর loom theme).
-- Keep in sync with TIER_PRICE in src/designs/registry.ts; live prices can still be changed at /admin/designs.
insert into public.design_prices(design, price) values ('sadajamdani', 2190)
on conflict (design) do update set price = excluded.price;
