-- Demo trees for designing the forest. Run in the Supabase SQL editor.
-- Every demo account uses an @wishtree.invalid email and every demo tree a demo-N slug,
-- so the REMOVE block below deletes exactly these and nothing else.

-- Demo trees for designing the forest. Run in the Supabase SQL editor.
-- Every demo account uses an @wishtree.invalid email and every demo tree a demo-N slug,
-- so the REMOVE block below deletes exactly these and nothing else.

-- ADD 35 demo trees with sealed wishes --------------------------------------
with names(n, name) as (values
  (1,'Minh Anh'),(2,'Linh'),(3,'Bảo Ngọc'),(4,'Jasmine'),(5,'Khoa'),(6,'Mai Phương'),(7,'Ethan'),(8,'Thảo Vy'),
  (9,'Quân'),(10,'Sophia'),(11,'Gia Huy'),(12,'Trâm'),(13,'Daniel'),(14,'Ngọc Hân'),(15,'Tuấn Kiệt'),
  (16,'Khánh Linh'),(17,'Hải Đăng'),(18,'Yến Nhi'),(19,'Hoàng Long'),(20,'Thanh Hằng'),
  (21,'Lucas'),(22,'Emma'),(23,'Liam'),(24,'Olivia'),(25,'Noah'),
  (26,'Ava'),(27,'William'),(28,'Isabella'),(29,'James'),(30,'Mia'),
  (31,'Benjamin'),(32,'Charlotte'),(33,'Henry'),(34,'Amelia'),(35,'Alexander')),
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

-- ADD ONLY THE 20 NEW TREES (demo-16 to demo-35) ----------------------------
-- Run this if you already have demo-1 through demo-15:
-- with names(n, name) as (values
--   (16,'Khánh Linh'),(17,'Hải Đăng'),(18,'Yến Nhi'),(19,'Hoàng Long'),(20,'Thanh Hằng'),
--   (21,'Lucas'),(22,'Emma'),(23,'Liam'),(24,'Olivia'),(25,'Noah'),
--   (26,'Ava'),(27,'William'),(28,'Isabella'),(29,'James'),(30,'Mia'),
--   (31,'Benjamin'),(32,'Charlotte'),(33,'Henry'),(34,'Amelia'),(35,'Alexander')),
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


