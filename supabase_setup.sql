-- =====================================================================
-- إعداد قاعدة بيانات الصيدلية على Supabase (مع حماية Row Level Security)
-- =====================================================================
-- طريقة التشغيل للمبتدئين:
-- 1. افتح لوحة تحكم Supabase -> SQL Editor -> New Query
-- 2. انسخ كل هذا الملف والصقه هناك
-- 3. اضغط زر Run
-- 4. بعد إنشاء حساب المالك من Authentication -> Users، عدّل البريد
--    في آخر هذا الملف وشغّل سطر INSERT INTO public.admin_users فقط.
-- =====================================================================

-- تفعيل امتداد توليد المعرفات العشوائية
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1) جدول بريد صاحب الصيدلية (المدراء المصرح لهم فقط)
-- ---------------------------------------------------------------------
create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- لا يستطيع أي زائر قراءة أو تعديل جدول المدراء
drop policy if exists "admin_users_self_read" on public.admin_users;
create policy "admin_users_self_read"
  on public.admin_users
  for select
  to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- دالة مساعدة آمنة للتحقق مما إذا كان المستخدم الحالي هو صاحب الصيدلية
create or replace function public.is_pharmacy_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    auth.role() = 'authenticated'
    and exists (
      select 1
      from public.admin_users a
      where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    );
$$;

revoke all on function public.is_pharmacy_admin() from public;
grant execute on function public.is_pharmacy_admin() to anon, authenticated;

-- ---------------------------------------------------------------------
-- 2) جدول المنتجات (products)
-- ---------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  category text not null check (
    category in ('مسكنات', 'برد وكحة', 'فيتامينات', 'عناية', 'أطفال', 'إسعافات')
  ),
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  discount_price numeric(10, 2) check (
    discount_price is null or (discount_price >= 0 and discount_price < price)
  ),
  requires_rx boolean not null default false,
  image_url text not null default '',
  stock_qty integer not null default 0 check (stock_qty >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_active on public.products (is_active);

alter table public.products enable row level security;

-- الزائر يقرأ المنتجات النشطة فقط، والمدير يقرأ جميع المنتجات
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read"
  on public.products
  for select
  to anon, authenticated
  using (is_active = true or public.is_pharmacy_admin());

-- الإضافة والتعديل والحذف للمدير فقط
drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert"
  on public.products
  for insert
  to authenticated
  with check (public.is_pharmacy_admin());

drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update"
  on public.products
  for update
  to authenticated
  using (public.is_pharmacy_admin())
  with check (public.is_pharmacy_admin());

drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete"
  on public.products
  for delete
  to authenticated
  using (public.is_pharmacy_admin());

-- ---------------------------------------------------------------------
-- 3) جدول الطلبات (orders)
-- ---------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique default (
    'PH-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))
  ),
  customer_name text not null check (char_length(trim(customer_name)) >= 2),
  customer_phone text not null check (char_length(trim(customer_phone)) >= 6),
  customer_address text not null check (char_length(trim(customer_address)) >= 4),
  notes text not null default '',
  items jsonb not null check (
    jsonb_typeof(items) = 'array' and jsonb_array_length(items) > 0
  ),
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  discount_total numeric(10, 2) not null default 0 check (discount_total >= 0),
  delivery_fee numeric(10, 2) not null default 0 check (delivery_fee >= 0),
  total numeric(10, 2) not null check (total >= 0),
  payment_method text not null default 'الدفع عند الاستلام',
  has_rx_items boolean not null default false,
  status text not null default 'جديد' check (status in ('جديد', 'اتوصل', 'ملغي')),
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

alter table public.orders enable row level security;

-- الزائر يضيف طلباً جديداً فقط (ولا يمكنه أبداً قراءة الطلبات أو تعديلها)
drop policy if exists "orders_public_insert" on public.orders;
create policy "orders_public_insert"
  on public.orders
  for insert
  to anon, authenticated
  with check (
    status = 'جديد'
    and payment_method = 'الدفع عند الاستلام'
  );

-- قراءة وتعديل وحذف الطلبات لصاحب الصيدلية فقط
drop policy if exists "orders_admin_select" on public.orders;
create policy "orders_admin_select"
  on public.orders
  for select
  to authenticated
  using (public.is_pharmacy_admin());

drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update"
  on public.orders
  for update
  to authenticated
  using (public.is_pharmacy_admin())
  with check (public.is_pharmacy_admin());

drop policy if exists "orders_admin_delete" on public.orders;
create policy "orders_admin_delete"
  on public.orders
  for delete
  to authenticated
  using (public.is_pharmacy_admin());

-- ---------------------------------------------------------------------
-- 4) بيانات منتجات أولية (يمكنك تعديلها أو حذفها من صفحة الإدارة لاحقاً)
-- ---------------------------------------------------------------------
insert into public.products
  (name, category, description, price, discount_price, requires_rx, image_url, stock_qty, is_active)
select * from (values
  ('باراسيتامول 500 مجم (20 قرص)', 'مسكنات', 'مسكن للآلام وخافض للحرارة مناسب للبالغين عند الصداع أو الإجهاد.', 35.00, 28.00, false, './assets/cat_painkillers.jpg', 40, true),
  ('إيبوبروفين 400 مجم (20 قرص)', 'مسكنات', 'مضاد للالتهاب ومسكن للآلام العضلية وآلام الأسنان. يُصرف بإشراف صيدلي.', 48.00, null::numeric, true, './assets/cat_painkillers.jpg', 25, true),
  ('ديكلوفيناك جِل مسكن موضعي (50 جم)', 'مسكنات', 'جِل سريع الامتصاص لتخفيف آلام المفاصل والظهر والشد العضلي.', 75.00, 62.00, false, './assets/cat_painkillers.jpg', 18, true),
  ('شراب أعشاب مهدئ للكحة (120 مل)', 'برد وكحة', 'تركيبة لطيفة بخلاصة اللبلاب والزعتر لتهدئة الكحة وتلطيف الحلق.', 85.00, 70.00, false, './assets/cat_cold_cough.jpg', 30, true),
  ('بخاخ ماء بحر للأنف (100 مل)', 'برد وكحة', 'يساعد على ترطيب الأنف وتنظيفه وتخفيف الاحتقان بشكل طبيعي يومياً.', 110.00, null::numeric, false, './assets/cat_cold_cough.jpg', 22, true),
  ('مضاد حيوي واسع المجال (روشتة)', 'برد وكحة', 'لا يُصرف إلا بوصفة طبية معتمدة من الطبيب المعالج وتحديد الجرعة المناسبة.', 120.00, null::numeric, true, './assets/cat_cold_cough.jpg', 15, true),
  ('فيتامين د3 تركيز 1000 وحدة (60 كبسولة)', 'فيتامينات', 'يدعم صحة العظام والمناعة اليومية بتركيبة سهلة البلع.', 165.00, 139.00, false, './assets/cat_vitamins.jpg', 35, true),
  ('فيتامين سي + زنك فوار (20 قرص)', 'فيتامينات', 'مكمل يومي لدعم مناعة الجسم وتقليل الإجهاد بنكهة البرتقال المنعشة.', 95.00, null::numeric, false, './assets/cat_vitamins.jpg', 50, true),
  ('أوميجا 3 نقي (30 كبسولة)', 'فيتامينات', 'يساهم في دعم صحة القلب والتركيز والنشاط اليومي.', 220.00, 185.00, false, './assets/cat_vitamins.jpg', 20, true),
  ('كريم مرطب طبي للبشرة الجافة (200 مل)', 'عناية', 'ترطيب عميق خالٍ من العطور ومناسب للبشرة الحساسة والمعرضة للجفاف.', 195.00, 160.00, false, './assets/cat_care.jpg', 28, true),
  ('غسول وجه لطيف متوازن (150 مل)', 'عناية', 'ينظف البشرة بعمق دون أن يسبب جفافاً، مناسب للاستخدام الصباحي والمسائي.', 175.00, null::numeric, false, './assets/cat_care.jpg', 24, true),
  ('كريم علاجي موضعي (روشتة)', 'عناية', 'تركيبة جلدية طبية تُصرف تحت إشراف طبيب الجلدية فقط.', 90.00, null::numeric, true, './assets/cat_care.jpg', 12, true),
  ('لوشن لطيف للأطفال (250 مل)', 'أطفال', 'يحافظ على نعومة بشرة الطفل الحساسة بتركيبة خفيفة مختبرة طبياً.', 145.00, 125.00, false, './assets/cat_kids.jpg', 30, true),
  ('ترمومتر رقمي سريع للأطفال', 'أطفال', 'قياس دقيق وسهل خلال ثوانٍ بطرف مرن وآمن للأطفال والرضع.', 130.00, null::numeric, false, './assets/cat_kids.jpg', 16, true),
  ('محلول معالجة الجفاف للأطفال (10 أكياس)', 'أطفال', 'يساعد في تعويض الأملاح والسوائل عند النزلات المعوية بإرشاد الطبيب.', 42.00, null::numeric, false, './assets/cat_kids.jpg', 45, true),
  ('شنطة إسعافات أولية منزلية', 'إسعافات', 'تحتوي على شاش معقم، ضمادات لاصقة، رباط ضاغط ومطهر أساسي للمنزل.', 260.00, 215.00, false, './assets/cat_first_aid.jpg', 14, true),
  ('مطهر جروح لطيف (100 مل)', 'إسعافات', 'مناسب لتنظيف الجروح السطحية والخدوش البسيطة قبل تغطيتها بالضمادة.', 55.00, null::numeric, false, './assets/cat_first_aid.jpg', 38, true),
  ('علبة لصقات طبية مقاومة للماء (40 قطعة)', 'إسعافات', 'مقاسات متنوعة تحمي الجروح الصغيرة مع تهوية مناسبة وثبات مريح.', 45.00, 38.00, false, './assets/cat_first_aid.jpg', 60, true)
) as seed(name, category, description, price, discount_price, requires_rx, image_url, stock_qty, is_active)
where not exists (select 1 from public.products limit 1);

-- ---------------------------------------------------------------------
-- 5) خطوة أخيرة مهمة: تفعيل بريد صاحب الصيدلية
-- ---------------------------------------------------------------------
-- بعد إنشاء حسابك من Authentication -> Users -> Add user
-- امسح الشرطتين (--) من أول السطر التالي واكتب إيميلك الحقيقي ثم اضغط Run:
--
-- insert into public.admin_users (email) values ('owner@example.com') on conflict do nothing;
