# دليل الإطلاق والنشر والـ SEO والـ GEO — شركة العاصمة لنقل الأثاث (العاصمة جروب)

خطوات عملية لربط أدوات الفهرسة والذكاء الاصطناعي والتتبع وخرائط جوجل بملف إعداد واحد (`content/seo_config.json`)، مع الحفاظ على توافق كامل مع فحص `scripts/qa_audit.py`.

---

## 1. الروابط الحالية للمشروع

- **الموقع المباشر (Vercel):** `https://www.alasemagroup.com/`
- **تأكد من إعداد Domain Redirect في Vercel:** `alasemagroup.com` → `www.alasemagroup.com` (تحويل دائم 301).
- **مستودع GitHub:** `https://github.com/Mohamed3tef55/alasema-moving` (أي Push على `main` ينشر تلقائيًا على Vercel خلال ثوانٍ).

---

## 2. الربط السريع عبر `content/seo_config.json` (خطوة واحدة لكل الإعدادات)

املأ القيم الحقيقية داخل `content/seo_config.json`:

```json
{
  "ga4_measurement_id": "G-XXXXXXXXXX",
  "gsc_verification": "GOOGLE_HTML_TAG_CODE",
  "bing_verification": "BING_HTML_TAG_CODE",
  "indexnow_key": "YOUR_HEX_INDEXNOW_KEY",
  "gbp_url": "https://maps.google.com/?cid=...",
  "gbp_review_url": "https://g.page/r/.../review",
  "same_as": [
    "https://www.facebook.com/...",
    "https://www.instagram.com/...",
    "https://www.tiktok.com/@..."
  ]
}
```

- انسخ أيضًا قيمة `ga4_measurement_id` و`gbp_url` و`gbp_review_url` في `assets/js/config.js` ليتم تحميل **GA4 (`gtag.js`)** تلقائيًا في وقت الخمول (Idle) بدون التأثير على سرعة LCP.
- أضف روابط `same_as` داخل JSON-LD الخاص بـ `MovingCompany` في `index.html`.
- أعد توليد الصفحات وملفات `sitemap.xml` و`robots.txt` و`llms.txt` و`llms-full.txt` وملف مفتاح `<indexnow_key>.txt`:
  ```powershell
  python scripts/generate_seo_pages.py; python scripts/qa_audit.py
  ```
- لو ساعة جهازك مختلفة عن التاريخ الفعلي وقت النشر، مرّر التاريخ الصحيح عند التوليد:
  ```powershell
  $env:BUILD_DATE="2026-12-31"; python scripts/generate_seo_pages.py
  ```

---

## 3. التسجيل في Google Search Console وBing Webmaster وIndexNow وGA4

1. **Google Search Console:**
   - افتح [search.google.com/search-console](https://search.google.com/search-console).
   - أضف Domain Property لـ `alasemagroup.com` أو URL Prefix لـ `https://www.alasemagroup.com/`.
   - من قائمة **Sitemaps** أرسل: `sitemap.xml`.
   - اطلب فهرسة: `/` و`/services/apartments-villas.html` و`/services/furniture-winch.html` و`/services/offices-companies.html`.
2. **Bing Webmaster Tools + IndexNow (حاسم للظهور في ChatGPT Search وCopilot):**
   - افتح [bing.com/webmasters](https://www.bing.com/webmasters) واستورد الموقع مباشرة من Google Search Console.
   - أرسل `sitemap.xml` وولّد مفتاح **IndexNow** وضعه في `content/seo_config.json`.
   - بعد النشر على Vercel نفّذ:
     ```powershell
     python scripts/submit_indexnow.py --dry-run
     python scripts/submit_indexnow.py
     ```
3. **تتبع التحويلات (GA4):**
   - الأحداث المسجّلة تلقائيًا عبر `window.alasemaTrack`:
     - `phone_call_click`
     - `whatsapp_click`
     - `quick_quote_submit`
   - علّم هذه الأحداث الثلاثة كـ **Key Events / Conversions** داخل لوحة GA4.

---

## 4. إعداد Google Business Profile (خرائط جوجل — الأهم محليًا)

1. افتح [business.google.com](https://business.google.com) وسجّل حسابًا باسم: **«شركة العاصمة لنقل الأثاث»**.
2. **التصنيف الأساسي:** `Moving company` (شركة نقل أثاث).
3. **العنوان (المقطم):** إذا لم يكن المقر يستقبل عملاء مباشرة، فعّل **Service-Area Business** (نطاق خدمة يغطي 13 منطقة بالقاهرة الكبرى + 6 محافظات).
4. **الهاتف:** `01030058104` — **ساعات العمل:** 24 ساعة يوميًا بدون إجازات — **الموقع:** `https://www.alasemagroup.com/`.
5. **الصور:** ارفع الصور المعتمدة من مجلد `google-business-photos/`.
6. **قالب رسالة واتساب لطلب التقييم بعد النقلة:**
   > الحمد لله على سلامة نقلتك مع شركة العاصمة لنقل الأثاث (العاصمة جروب) 🙏
   > لو الخدمة عجبتك، تقييمك السريع على خرائط جوجل هيساعدنا جدًا ويفيد غيرك:
   > `[ضع رابط التقييم المباشر هنا]`

---

## 5. قائمة تحقق بعد كل تحديث

```powershell
python scripts/generate_seo_pages.py
python scripts/qa_audit.py
python scripts/submit_indexnow.py
```
