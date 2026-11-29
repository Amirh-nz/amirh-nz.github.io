# Personal website + Flood Interactive Simulation

## ساختار
```
index.html  projects.html  publications.html  about.html   صفحه‌های سایت
admin.html                                                  پنل ویرایش (بدون کدنویسی)
content/content.js                                          همه متن‌های سایت (پنل این فایل را می‌سازد)
assets/css/site.css, admin.css
assets/js/site.js      رندر منو، فوتر و صفحه‌ها از روی content.js
assets/js/hero.js      انیمیشن آب با three.js (صفحه اول)
assets/js/weather.js   ویجت آب‌وهوا (IP یا موقعیت دقیق)
assets/js/admin.js     پنل مدیریت
apps/flood-simulator/  شبیه‌ساز سیل (ساختار جدید)
  index.html, css/simulator.css, data/flood-data.js (نتایج HEC-RAS)
  js/loader.js        باز کردن داده و بارگذاری ماژول‌ها به ترتیب
  js/dem.js, mesh-grid.js, scene.js, terrain.js, water.js, particles.js,
  js/vegetation.js, markers.js, playback.js, chart.js, controls.js, probe.js, main.js
```

## اجرا
فایل‌ها را روی هر هاست استاتیک بگذارید (GitHub Pages، Netlify، Vercel) یا برای تست محلی در پوشه اجرا کنید:
`python3 -m http.server 8000` و بعد http://localhost:8000
موقعیت دقیق مرورگر فقط روی https کار می‌کند.

## ویرایش محتوا
1. `admin.html` را باز کنید، متن‌ها و پروژه‌ها و مقالات را ویرایش کنید. تغییرات همان لحظه به‌صورت پیش‌نویس در مرورگر شما ذخیره می‌شود و روی خود سایت پیش‌نمایش دارد.
2. برای عمومی شدن: تب «انتشار» → یا `content.js` را دانلود و جایگزین کنید، یا با توکن GitHub مستقیم منتشر کنید.

نکته امنیتی: `admin.html` رمز ندارد. هر کسی می‌تواند آن را باز کند ولی فقط روی مرورگر خودش پیش‌نویس می‌سازد؛ بدون توکن GitHub شما چیزی منتشر نمی‌شود. توکن را فقط با دسترسی Contents روی همین یک مخزن بسازید.

## آب‌وهوا و حریم خصوصی
موقعیت تقریبی از IP بازدیدکننده با سرویس‌های ipwho.is (و در صورت خطا ipapi.co) گرفته می‌شود و آب‌وهوا از Open-Meteo. یعنی IP بازدیدکننده برای این سرویس‌ها ارسال می‌شود؛ اگر لازم است در صفحه حریم خصوصی به آن اشاره کنید.
