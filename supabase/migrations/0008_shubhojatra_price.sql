-- New premium design "shubhojatra" (wedding-car journey). Keep in sync with TIER_PRICE in src/designs/registry.ts.
insert into public.design_prices(design, price) values ('shubhojatra', 2190)
on conflict (design) do update set price = excluded.price;
