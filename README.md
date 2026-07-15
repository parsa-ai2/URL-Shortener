# URL Shortener

A Node.js + Express web application that lets registered users shorten long URLs, manage their account, and view a history of the links they've created.

## How It Works

### 1. App Bootstrap (`index.js`)
The app initializes Express, sets **EJS** as the view engine, and enables `express-session` for session-based authentication (cookie expires after 1 hour). On startup, Sequelize syncs the models with the SQLite database (`sequelize.sync({ force: false })`), creating tables if they don't already exist. Two route modules are mounted at the root path (`/`): the auth routes and the user routes.

### 2. Registration
`GET /register` renders the registration form. `POST /register` validates that `username`, `email`, `password`, and `confirmPassword` are present, checks that the passwords match and meet a minimum length, hashes the password, and creates a new `User` record. If the username or email is already taken, Sequelize's unique constraint error is caught and a friendly message is returned. On success, the client is told to redirect to `/login`.

### 3. Login
`GET /login` renders the login form. `POST /login` looks up a user by either **username or email** (using Sequelize's `Op.or`), compares the submitted password against the stored bcrypt hash, and — if it matches — stores the user's `id`, `username`, and `email` in `req.session.user`. This session object is what the `isAuthenticated` middleware checks on protected routes. On success it responds with `{ success: true, redirect: '/' }`.

### 4. Password Recovery
- `GET /forget` shows a form asking for the user's email.
- `POST /forget` generates a random token (`generateUniqueString`), saves it on the user's `forget_pass` field, and (currently) just logs the reset link to the console instead of emailing it — `http://localhost:3000/forget/<token>`.
- `GET /forget/:forget_key` renders the reset-password form.
- `POST /forget/:forget_key` finds the user by that token, validates the new password and confirmation, hashes it, updates the user record, and shows a success message.

### 5. URL Shortening (core feature)
`GET /` (protected by `isAuthenticated`) renders the home page where a logged-in user can submit a URL. `POST /` generates a random short key via `generateUniqueString()`, checks the database to make sure the key isn't already taken (retrying up to 10 times), and stores the mapping between the original URL and the key in the `short_url` table. The page then re-renders showing the generated key.

### 6. Redirecting Short Links
`GET /u/:key` looks up the key in the database and, if found, redirects the browser to the original URL; otherwise it redirects back to `/`.

### 7. Profile
`GET /profile` (protected) fetches the current user's data from the session's `id` and renders it. `POST /profile` lets the user update their username, email, and/or password — checking that a new username/email isn't already used by someone else, and validating password rules (matching confirmation, minimum length) before hashing and saving.

### 8. History
`GET /history` (protected) currently fetches **all** shortened URLs in the database (not filtered per user) and displays each one's original URL alongside its shortened form (`http://localhost:3000/u/<key>`).

## Authentication Model
Authentication is session-based (not JWT). After a successful login, `req.session.user` is populated, and `isAuthenticated` middleware guards routes like `/`, `/profile`, and `/history` — redirecting or rejecting requests without a valid session.

## Database Models
- **User**: username, email, password (bcrypt hash), forget_pass (reset token)
- **shorturl**: url (original), key (unique short code)

## Tech Stack
- Node.js, Express
- Sequelize ORM + SQLite
- EJS templating
- express-session for auth sessions
- bcrypt for password hashing

## ⚠️ Notes / Things Worth Double-Checking
- In `index.js`'s `POST /register` handler, `bcrypt` isn't imported and `hashedPassword` is referenced before it's properly assigned — this route likely needs the same password-hashing block used in the profile update route.
- `GET /history` returns *all* shortened links from every user rather than filtering by `req.session.user.id` — you may want to scope this per user.
- The password-reset link is only logged to the console; there's no actual email-sending integration yet.

---

# کوتاه‌کننده لینک (URL Shortener)

یک وب‌اپلیکیشن Node.js + Express که به کاربران ثبت‌نام‌شده اجازه می‌ده لینک‌های بلند رو کوتاه کنن، حسابشون رو مدیریت کنن و تاریخچه لینک‌های ساخته‌شده رو ببینن.

## اپلیکیشن چطور کار می‌کنه

### ۱. راه‌اندازی اولیه (`index.js`)
اپ ابتدا Express رو راه‌اندازی می‌کنه، **EJS** رو به‌عنوان view engine تنظیم می‌کنه و `express-session` رو برای احراز هویت مبتنی بر سشن فعال می‌کنه (کوکی بعد از ۱ ساعت منقضی می‌شه). موقع اجرا، Sequelize مدل‌ها رو با دیتابیس SQLite سینک می‌کنه (`sequelize.sync({ force: false })`) و اگه جدول‌ها وجود نداشته باشن می‌سازتشون. دو ماژول روت (auth و user) روی مسیر ریشه (`/`) مانت شدن.

### ۲. ثبت‌نام
`GET /register` فرم ثبت‌نام رو نمایش می‌ده. `POST /register` چک می‌کنه که `username`، `email`، `password` و `confirmPassword` پر شده باشن، تطابق و حداقل طول رمز عبور رو بررسی می‌کنه، رمز رو هش می‌کنه و یک رکورد `User` جدید می‌سازه. اگه یوزرنیم یا ایمیل تکراری باشه، خطای Unique Constraint سیکوئلایز گرفته می‌شه و پیام مناسب برگردونده می‌شه. در صورت موفقیت، کلاینت به ریدایرکت به `/login` راهنمایی می‌شه.

### ۳. ورود
`GET /login` فرم ورود رو نشون می‌ده. `POST /login` کاربر رو با **یوزرنیم یا ایمیل** (با استفاده از `Op.or` سیکوئلایز) پیدا می‌کنه، رمز واردشده رو با هش bcrypt ذخیره‌شده مقایسه می‌کنه و در صورت تطابق، `id`، `username` و `email` کاربر رو داخل `req.session.user` ذخیره می‌کنه. این آبجکت سشن همون چیزیه که میدلور `isAuthenticated` روی روت‌های محافظت‌شده چک می‌کنه. در صورت موفقیت پاسخ `{ success: true, redirect: '/' }` برمی‌گرده.

### ۴. بازیابی رمز عبور
- `GET /forget` فرمی برای گرفتن ایمیل کاربر نشون می‌ده.
- `POST /forget` یک توکن رندوم (`generateUniqueString`) می‌سازه، اون رو داخل فیلد `forget_pass` کاربر ذخیره می‌کنه و (فعلاً) به‌جای ارسال ایمیل، لینک بازیابی رو توی کنسول لاگ می‌کنه — `http://localhost:3000/forget/<token>`.
- `GET /forget/:forget_key` فرم تنظیم رمز جدید رو نمایش می‌ده.
- `POST /forget/:forget_key` کاربر رو با اون توکن پیدا می‌کنه، رمز جدید و تکرارش رو اعتبارسنجی می‌کنه، هش می‌کنه، رکورد کاربر رو آپدیت می‌کنه و پیام موفقیت نشون می‌ده.

### ۵. کوتاه‌سازی لینک (قابلیت اصلی)
`GET /` (محافظت‌شده با `isAuthenticated`) صفحه اصلی رو نشون می‌ده که کاربر لاگین‌شده می‌تونه یک URL بفرسته. `POST /` یک کد کوتاه رندوم با `generateUniqueString()` می‌سازه، چک می‌کنه که این کد قبلاً استفاده نشده باشه (تا ۱۰ بار تلاش می‌کنه)، و رابطه بین URL اصلی و کد رو داخل جدول `short_url` ذخیره می‌کنه. سپس همون صفحه با نمایش کد ساخته‌شده دوباره رندر می‌شه.

### ۶. ریدایرکت لینک‌های کوتاه
`GET /u/:key` کد رو داخل دیتابیس جستجو می‌کنه و اگه پیدا بشه، مرورگر رو به URL اصلی ریدایرکت می‌کنه؛ در غیر این‌صورت به `/` برمی‌گردونه.

### ۷. پروفایل
`GET /profile` (محافظت‌شده) اطلاعات کاربر جاری رو از روی `id` داخل سشن می‌گیره و نمایش می‌ده. `POST /profile` به کاربر اجازه می‌ده یوزرنیم، ایمیل و/یا رمز عبورش رو آپدیت کنه — با چک اینکه یوزرنیم/ایمیل جدید توسط کس دیگه‌ای استفاده نشده باشه و قوانین رمز عبور (تطابق تکرار، حداقل طول) قبل از هش‌کردن و ذخیره‌سازی رعایت بشه.

### ۸. تاریخچه
`GET /history` (محافظت‌شده) فعلاً **همه** لینک‌های کوتاه‌شده داخل دیتابیس رو (بدون فیلتر بر اساس کاربر) می‌گیره و URL اصلی هر کدوم رو کنار فرم کوتاه‌شدش (`http://localhost:3000/u/<key>`) نمایش می‌ده.

## مدل احراز هویت
احراز هویت مبتنی بر سشنه (نه JWT). بعد از لاگین موفق، `req.session.user` پر می‌شه و میدلور `isAuthenticated` روت‌هایی مثل `/`، `/profile` و `/history` رو محافظت می‌کنه — و درخواست‌های بدون سشن معتبر رو ریدایرکت یا رد می‌کنه.

## مدل‌های دیتابیس
- **User**: username، email، password (هش bcrypt)، forget_pass (توکن بازیابی)
- **shorturl**: url (لینک اصلی)، key (کد کوتاه یکتا)

## تکنولوژی‌های استفاده‌شده
- Node.js، Express
- Sequelize ORM + SQLite
- قالب‌بندی EJS
- express-session برای سشن‌های احراز هویت
- bcrypt برای هش کردن رمز عبور

## ⚠️ نکاتی که ارزش بررسی دوباره دارن
- توی هندلر `POST /register` داخل `index.js`، `bcrypt` ایمپورت نشده و `hashedPassword` قبل از اینکه درست مقداردهی بشه استفاده می‌شه — این روت احتمالاً به همون بلاک هش کردن رمز عبوری که توی روت آپدیت پروفایل استفاده شده نیاز داره.
- `GET /history` همه لینک‌های کوتاه‌شده همه کاربرا رو برمی‌گردونه، نه فقط بر اساس `req.session.user.id` — شاید بخوای این رو مختص هر کاربر کنی.
- لینک بازیابی رمز عبور فعلاً فقط توی کنسول لاگ می‌شه؛ هنوز ارسال ایمیل واقعی پیاده‌سازی نشده.
