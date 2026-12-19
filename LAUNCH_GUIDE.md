# دليل الإطلاق والنشر — شركة العاصمة لنقل الأثاث

خطوات عملية ومباشرة لرفع الموقع أونلاين مجانًا وبأعلى سرعة في مصر، وربط الدومين، والتسجيل في جوجل وخرائط جوجل.

---

## 1. رفع المشروع على GitHub

1. أنشئ Repository جديد فارغ على GitHub (مثلاً باسم `alasema-moving`).
2. افتح PowerShell داخل مجلد المشروع ونفّذ الأوامر التالية (استبدل الرابط برابط الـ Repo الخاص بك):

```powershell
cd "c:\Users\mohamedatefali\Desktop\New folder\alasema-moving"
git remote add origin https://github.com/USERNAME/alasema-moving.git
git push -u origin main
```

---

## 2. النشر المجاني (اختر منصة واحدة — الموصى به: Cloudflare Pages)

### الخيار أ: Cloudflare Pages *(الأسرع عالميًا وفي مصر — مجاني 100%)*
1. ادخل على [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. اختر مستودع `alasema-moving`.
3. إعدادات البناء:
   - **Framework preset:** `None`
   - **Build command:** *(اتركه فارغًا)*
   - **Build output directory:** `/`
4. اضغط **Save and Deploy** — الموقع سيعمل خلال أقل من دقيقة مع شهادة SSL مجانية.

### الخيار ب: Netlify
1. ادخل على [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project**.
2. اختر GitHub → `alasema-moving` → **Publish directory:** `.` → **Deploy**.

### الخيار ج: GitHub Pages
1. داخل GitHub Repo → **Settings** → **Pages**.
2. اختر **Deploy from a branch** → فرع `main` → المجلد `/ (root)` → **Save**.

---

## 3. تحديث الدومين عند شرائه (في دقيقة واحدة)

الدومين المؤقت مضبوط الآن على `https://alasemamoving.com`. بمجرد شراء دومينك الفعلي:
1. افتح `scripts/generate_seo_pages.py` وعدّل السطر:
   ```python
   SITE_URL = "https://YOUR-DOMAIN.com"
   ```
2. افتح `index.html` وعدّل رابط `<link rel="canonical" ...>` لنفس الدومين.
3. أعد توليد الصفحات وملف `sitemap.xml` و`robots.txt`:
   ```powershell
   python scripts/generate_seo_pages.py
   python scripts/qa_audit.py
   git add .
   git commit -m "chore: set production domain"
   git push
   ```

---

## 4. التسجيل في Google Search Console و Analytics

1. **Google Search Console:**
   - افتح [search.google.com/search-console](https://search.google.com/search-console).
   - أضف الدومين وأثبت الملكية عبر DNS في Cloudflare (أو ملف HTML).
   - من قائمة **Sitemaps** أضف الرابط: `sitemap.xml` واضغط **Submit**.
2. **تتبع المكالمات ونقرات الواتساب (GA4 / Google Ads):**
   - الموقع مجهز بالفعل بدالة `window.alasemaTrack(eventName, payload)` التي تسجل تلقائيًا:
     - `phone_call_click` (النقر على الاتصال)
     - `whatsapp_click` (النقر على أي زر واتساب)
     - `quick_quote_submit` (إرسال جسر التسعير العائم)
   - فقط ألصق كود **Google Tag (`gtag.js`)** داخل `<head>` وسيعمل التتبع فورًا بدون تعديل أي كود إضافي.

---

## 5. إعداد Google Business Profile (خرائط جوجل — الأهم محليًا)

1. ادخل على [business.google.com](https://business.google.com) وسجّل حسابًا باسم: **«شركة العاصمة لنقل الأثاث»**.
2. **التصنيف الأساسي:** `Moving company` (شركة نقل أثاث).
   - **تصنيفات إضافية:** `Moving and storage service` · `Piano moving service`.
3. **العنوان (المقطم):**
   - إذا لم يكن المقر يستقبل عملاء مباشرة، فعّل خيار **Service-Area Business** (نطاق خدمة يغطي الـ 13 منطقة والـ 6 محافظات مع إخفاء عنوان الشارع التفصيلي).
4. **الهاتف:** `01030058104` — **ساعات العمل:** مفتوح 24 ساعة يوميًا (7 أيام).
5. **الصور:** ارفع الصور العشر المحسنة من مجلد `assets/images/optimized/` فقط (صور حقيقية 100% — لا ترفع الصور المستبعدة التي تحتوي على أرقام قديمة).
6. **خطة التقييمات:** بعد كل نقلة ناجحة أرسل رابط التقييم للعميل على واتساب. الوصول لأول **50 تقييمًا حقيقيًا** سيضع الشركة في صدارة خرائط جوجل في المقطم والتجمع والمعادي.

---

## 6. تحديث الصور أو إضافة فيديو حقيقي مستقبلًا

- لإضافة صور حقيقية جديدة: ضعها في `assets/images/raw/`، حدّث القائمة في `scripts/process_media.py`، وشغّل:
  ```powershell
  python scripts/process_media.py scripts/editorial_manifest.json
  ```
- لإضافة **فيديو MP4 حقيقي قصير** (مثلاً للونش أو التغليف) مكان `assets/videos/alasema-reel.webp` في `index.html`:
  ```html
  <video autoplay muted loop playsinline poster="assets/images/optimized/fleet-winch-highrise-hero.webp" style="width:100%; display:block;">
    <source src="assets/videos/winch-demo.mp4" type="video/mp4" />
  </video>
  ```
- قبل أي رفع جديد شغّل دائمًا:
  ```powershell
  python scripts/qa_audit.py
  ```
