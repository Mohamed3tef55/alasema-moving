# دليل الإطلاق والنشر والـ SEO — شركة العاصمة لنقل الأثاث

خطوات عملية لمتابعة الموقع المنشور على Vercel، ربط الدومين عند شرائه، والتسجيل في Google Search Console وخرائط جوجل.

---

## 1. الروابط الحالية للمشروع

- **الموقع المباشر (Vercel):** `https://alasema-moving.vercel.app/`
- **مستودع GitHub:** `https://github.com/Mohamed3tef55/alasema-moving` (أي Push على `main` ينشر تلقائيًا على Vercel خلال ثوانٍ).

---

## 2. تحديث الدومين عند شرائه (في دقيقة واحدة)

الدومين مضبوط مؤقتًا الآن على `https://alasema-moving.vercel.app` ليتوافق مع الرابط الفعلي ويبدأ جوجل في الأرشفة فورًا. عند شراء الدومين الخاص بك (يفضل `.com` لعدم اشتراط سجل تجاري):

1. اربط الدومين من لوحة تحكم **Vercel** ← **Settings** ← **Domains**.
2. عدّل رابط الموقع في:
   - `scripts/generate_seo_pages.py` (المتغير `SITE_URL`)
   - `index.html` (`canonical`, `hreflang`, `og:*`, `twitter:*`, `JSON-LD`)
   - `gallery.html` (`canonical`, `hreflang`, `og:*`, `twitter:*`, `JSON-LD`)
3. أعد توليد الصفحات وملفات `sitemap.xml` و`robots.txt` و`llms.txt` ثم افحص وارفع:
   ```powershell
   python scripts/generate_seo_pages.py; python scripts/qa_audit.py
   git add .; git commit -m "chore: switch production domain"; git push origin main
   ```

---

## 3. التسجيل في Google Search Console و Analytics

1. **Google Search Console:**
   - افتح [search.google.com/search-console](https://search.google.com/search-console).
   - أضف رابط الموقع وأثبت الملكية (عبر DNS لو دومين خاص، أو وسم HTML).
   - من قائمة **Sitemaps** أضف: `sitemap.xml` واضغط **Submit**.
   - اطلب فهرسة الصفحة الرئيسية (`URL Inspection` ← `Request Indexing`).
2. **تتبع المكالمات ونقرات الواتساب (GA4 / Google Ads):**
   - الموقع مجهز بدالة `window.alasemaTrack(eventName, payload)` التي تسجل تلقائيًا:
     - `phone_call_click` (النقر على الاتصال)
     - `whatsapp_click` (النقر على أي زر واتساب)
     - `quick_quote_submit` (إرسال جسر التسعير العائم)
   - الصق كود **Google Tag (`gtag.js`)** داخل `<head>` وسيعمل التتبع مباشرة.

---

## 4. إعداد Google Business Profile (خرائط جوجل — الأهم محليًا)

1. افتح [business.google.com](https://business.google.com) وسجّل حسابًا باسم: **«شركة العاصمة لنقل الأثاث»**.
2. **التصنيف الأساسي:** `Moving company` (شركة نقل أثاث).
3. **العنوان (المقطم):**
   - إذا لم يكن المقر يستقبل عملاء مباشرة، فعّل خيار **Service-Area Business** (نطاق خدمة يغطي الـ 13 منطقة بالقاهرة الكبرى والـ 6 محافظات مع إخفاء عنوان الشارع التفصيلي).
4. **الهاتف:** `01030058104` — **ساعات العمل:** مفتوح 24 ساعة يوميًا (7 أيام بدون إجازات).
5. **الموقع الإلكتروني:** أضف رابط الموقع الفعلي.
6. **الصور:** ارفع الصور المحسنة من مجلد `assets/images/optimized/` فقط (تجنب الصور المستبعدة التي تحتوي على أرقام قديمة).
7. **خطة التقييمات:** بعد كل نقلة ناجحة أرسل رابط التقييم للعميل على واتساب. أول **50 تقييمًا حقيقيًا** ترفع الشركة بقوة في خرائط جوجل داخل المقطم والتجمع والمعادي.

---

## 5. قائمة تحقق سريعة بعد كل تحديث

- فحص شامل لكل الروابط والـ Schema وملفات SEO:
  ```powershell
  python scripts/qa_audit.py
  ```
- إعادة توليد صفحات الخدمات والمناطق والمدونة و`sitemap.xml` و`robots.txt` و`llms.txt`:
  ```powershell
  python scripts/generate_seo_pages.py
  ```
