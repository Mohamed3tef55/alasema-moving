# إدارة مقالات مدونة «دليل النقل» — شركة العاصمة لنقل الأثاث

جميع مقالات المدونة (`blog/*.html` وصفحة الفهرس `blog/index.html` و`sitemap.xml` و`llms.txt`) تُولَّد تلقائيًا من ملفات JSON الموجودة داخل هذا المجلد.

## التصنيفات المعتمدة (`category`)
- `compounds`: الكمبوندات والتصاريح
- `winch`: الونش والأدوار العليا
- `governorates`: المحافظات والسفر
- `planning`: تجهيز وتنظيم النقل

## إضافة مقال جديد (في 3 خطوات)
1. انسخ أي ملف JSON موجود (مثلاً `winch-guide-egypt.json`) وسمِّه باسم الرابط الجديد بالإنجليزية (`my-new-article.json`).
2. عدّل الحقول (`order`, `slug`, `category`, `title`, `seo_title`, `meta_desc`, `summary`, `reading_minutes`, `image`, `image_alt`, `key_takeaways`, `sections`, `faqs`, `related_areas`, `related_services`).
   - التزم بنطاق الشركة الصارم: **نقل أثاث الشقق والفيلات، ونش رفع الأثاث الهيدروليكي، ونقل أثاث المكاتب والشركات فقط**.
   - استخدم رقم الهاتف الرسمي `01030058104` فقط.
3. شغّل التوليد والفحص من جذر المشروع:
   ```powershell
   python scripts/generate_seo_pages.py; python scripts/qa_audit.py
   ```
   *(ملاحظة: حدّث عدد ملفات HTML المتوقع وروابط `sitemap.xml` في `scripts/qa_audit.py` عند إضافة مقالات جديدة.)*
