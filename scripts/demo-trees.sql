-- Demo trees for designing the forest. Run in the Supabase SQL editor.
-- Every demo account uses an @wishtree.invalid email, so the REMOVE block below deletes
-- exactly these and nothing else.

-- Live forest (Nov 2026): 25 demo trees, renamed to look like names people type themselves.
-- Slugs no longer start with demo-; the REMOVE block finds them by their @wishtree.invalid email.
-- minh anhh/minhanhh, linhh/linhhh, Bảo Ngọc/baongoc, jas/jasss, khoa nguyen/khoanguyen,
-- mai phuong/maiphuong, Ethan T/ethant, vyy/vyyy, qu4n/qu4n, soph/sophh, huy gia/giahuy,
-- tram anh/tramanh, danny/dannyy, ngoc han/ngochan, kietdz/kietdz, Khánh Linh/khanhlinh,
-- dangg ne/dangg-ne, nhii/nhii, long tran/longtran, hangg/hangg, lucas/lucas-ng, bé bơ/be-bo,
-- liv/livvv, an phuc/anphuc, chloe ng/chloe-ng

-- ADD 35 demo trees with sealed wishes --------------------------------------
with names(n, name) as (values
  (1,'minh anh ˙ᵕ˙'),(2,'linh cutee 🎀'),(3,'bảo ngọc ⋆.˚'),(4,'jas.mine 🍓'),(5,'khoa.mp3 🎧'),
  (6,'mai phương ☁️'),(7,'ethan ⋆｡°✩'),(8,'thảo vyy ૮₍ ˶•⤙•˶ ₎ა'),(9,'quan.exe ★'),(10,'sophia 🫧'),
  (11,'gia huyy 🧸'),(12,'trammie ˚୨୧⋆'),(13,'daniel 🧃'),(14,'ngọc hân ₊˚⊹'),(15,'tuấn kiệt ೀ'),
  (16,'khánh linh 🍰'),(17,'hải đăng 🌙'),(18,'yến nhi 🧋'),(19,'hoàng long ☕'),(20,'thanh hằng 🌷'),
  (21,'lucass 🛹'),(22,'emmaa 🍒'),(23,'liam.wav 💿'),(24,'olivia 🪐'),(25,'noah 🫧'),
  (26,'ava.zip 🪩'),(27,'williams 🎮'),(28,'bellla ໒꒰ྀི´ ˘ ` ꒱ྀིა'),(29,'jamesy 🌿'),(30,'mia ૮꒰ ˶• ༝ •˶꒱ა'),
  (31,'benji 🪐'),(32,'charlotte 🕊️'),(33,'henryy 🎲'),(34,'amelia 🥐'),(35,'alexander ★')),
u as (
  insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  select gen_random_uuid(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'demo-' || n || '@wishtree.invalid', now(), '{"provider":"email","providers":["email"],"demo":true}', '{"demo":true}',
         now() - (n || ' hours')::interval, now()
  from names returning id, email),
t as (
  insert into public.trees (owner_id, slug, owner_name, reveal_at, created_at)
  select u.id, 'demo-' || names.n, names.name, '2026-12-25 06:00:00+00', now() - (36 - names.n || ' hours')::interval
  from u join names on u.email = 'demo-' || names.n || '@wishtree.invalid'
  returning id, slug)
insert into public.wishes (tree_id, message, ornament, circle, display_name)
-- Strangers' circle (what visitors arriving from the forest see via ?from=forest)
select t.id,
       'Demo wish ' || g,
       (array['bow','bauble-red','bauble-green','star','bell','wreath','candle','holly','candycane','snowflake','stocking','gift'])[1 + floor(random()*12)::int],
       'strangers',
       null
from t, generate_series(1, 14) g
where g <= (3 + abs(hashtext(t.slug || '-strangers')) % 10)
union all
-- Friends' circle (what visitors see via direct tree link)
select t.id,
       'Demo wish ' || g,
       (array['bow','bauble-red','bauble-green','star','bell','wreath','candle','holly','candycane','snowflake','stocking','gift'])[1 + floor(random()*12)::int],
       'friends',
       (array['Alex', 'Sam', 'Taylor', 'Jordan', 'Morgan', 'Casey', 'Robin', 'Riley', 'Avery', 'Jamie'])[1 + floor(random()*10)::int]
from t, generate_series(1, 14) g
where g <= (2 + abs(hashtext(t.slug || '-friends')) % 8);

-- UPDATE EXISTING DEMO 1-15 NAMES TO GEN Z VIBES -----------------------------
-- update public.trees set owner_name = v.name
-- from (values
--   ('demo-1','minh anh ˙ᵕ˙'),('demo-2','linh cutee 🎀'),('demo-3','bảo ngọc ⋆.˚'),
--   ('demo-4','jas.mine 🍓'),('demo-5','khoa.mp3 🎧'),('demo-6','mai phương ☁️'),
--   ('demo-7','ethan ⋆｡°✩'),('demo-8','thảo vyy ૮₍ ˶•⤙•˶ ₎ა'),('demo-9','quan.exe ★'),
--   ('demo-10','sophia 🫧'),('demo-11','gia huyy 🧸'),('demo-12','trammie ˚୨୧⋆'),
--   ('demo-13','daniel 🧃'),('demo-14','ngọc hân ₊˚⊹'),('demo-15','tuấn kiệt ೀ')
-- ) as v(slug, name)
-- where trees.slug = v.slug;

-- ADD ONLY THE 20 NEW TREES (demo-16 to demo-35) WITH GEN Z NAMES -----------
-- with names(n, name) as (values
--   (16,'khánh linh 🍰'),(17,'hải đăng 🌙'),(18,'yến nhi 🧋'),(19,'hoàng long ☕'),(20,'thanh hằng 🌷'),
--   (21,'lucass 🛹'),(22,'emmaa 🍒'),(23,'liam.wav 💿'),(24,'olivia 🪐'),(25,'noah 🫧'),
--   (26,'ava.zip 🪩'),(27,'williams 🎮'),(28,'bellla ໒꒰ྀི´ ˘ ` ꒱ྀིა'),(29,'jamesy 🌿'),(30,'mia ૮꒰ ˶• ༝ •˶꒱ა'),
--   (31,'benji 🪐'),(32,'charlotte 🕊️'),(33,'henryy 🎲'),(34,'amelia 🥐'),(35,'alexander ★')),
-- u as (
--   insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
--   select gen_random_uuid(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
--          'demo-' || n || '@wishtree.invalid', now(), '{"provider":"email","providers":["email"],"demo":true}', '{"demo":true}',
--          now() - (n || ' hours')::interval, now()
--   from names returning id, email),
-- t as (
--   insert into public.trees (owner_id, slug, owner_name, reveal_at, created_at)
--   select u.id, 'demo-' || names.n, names.name, '2026-12-25 06:00:00+00', now() - (36 - names.n || ' hours')::interval
--   from u join names on u.email = 'demo-' || names.n || '@wishtree.invalid'
--   returning id, slug)
-- insert into public.wishes (tree_id, message, ornament, circle, display_name)
-- select t.id,
--        'Warm holiday wish ' || g,
--        (array['bow','bauble-red','bauble-green','star','bell','wreath','candle','holly','candycane','snowflake','stocking','gift'])[1 + floor(random()*12)::int],
--        'strangers',
--        null
-- from t, generate_series(1, 14) g
-- where g <= (3 + abs(hashtext(t.slug || '-strangers')) % 10)
-- union all
-- select t.id,
--        'Holiday wish from a friend ' || g,
--        (array['bow','bauble-red','bauble-green','star','bell','wreath','candle','holly','candycane','snowflake','stocking','gift'])[1 + floor(random()*12)::int],
--        'friends',
--        (array['Alex', 'Sam', 'Taylor', 'Jordan', 'Morgan', 'Casey', 'Robin', 'Riley', 'Avery', 'Jamie'])[1 + floor(random()*10)::int]
-- from t, generate_series(1, 14) g
-- where g <= (2 + abs(hashtext(t.slug || '-friends')) % 8);

-- REMOVE all demo trees (their wishes go with them) -------------------------
-- delete from auth.users where email like 'demo-%@wishtree.invalid';



