# 📦 Elzero Assignments Scraper

مشروع أوتوميشن كامل بيجمع **كل تكليفات كورس JavaScript Bootcamp** من موقع Elzero، وبيحفظ نسخة HTML لكل صفحة (Dump)، وبعدين بيولّد **مجلد** لكل تاسك ومعاه **README.md** مرتب فيه كل التفاصيل (العناوين، النصوص، الأكواد، الصور).

---

## 🧠 فكرة المشروع في سطرين
- بدل ما تزور كل صفحة يدويًا وتنسخ المحتوى، السكربتات بتعمل ده **أوتوماتيك**.
- الناتج: ملفّات جاهزة للمراجعة/الأرشفة/الطباعة أو حتى النشر الداخلي.

---

## 🧱 المعمارية (Pipeline)
الأوتوميشن ماشي في 3 مراحل رئيسية:

1) **جمع الروابط + حفظ الصفحة الرئيسية**  
   سكربت: `scrape-elzero-assignments.js`  
   - يجيب كل روابط صفحات التكليفات من كاتيجوري Elzero.
   - يحفظ نسخة HTML من الصفحة الرئيسية `page-dump.html`.

2) **عمل Dump لكل صفحة داخلية**  
   سكربت: `scrape-elzero-assignments-deep.js`  
   - يدخل كل رابط تكليف ويعمله `page-dump.html` خاص بيه.
   - كل الدامبس بتتخزن في فولدر `dumps/`.

3) **توليد README لكل تاسك**  
   سكربت: `generate-readmes.js`  
   - يقرأ ملفات الدامب من `dumps/` باستخدام Cheerio.
   - يستخرج العناوين والنصوص والأكواد والصور من منطقة `.base-content`.
   - ينشئ مجلد لكل تاسك باسم منسّق (مثال: `01-Introduction`).
   - يولّد ملف `README.md` داخل مجلد كل تاسك.

> **مهم:** تم تعديل الانتقاء (selectors) لـ `.base-content` بعد ملاحظة إن بعض السكربتات القديمة كانت بتجيب "No tasks found" بسبب اختيار خاطئ للـ DOM.

---

## ⚙️ المتطلبات
- Node.js 18+ (موصى به 20+)
- npm
- Puppeteer
- Cheerio

---

## 🚀 Usage Guide — طريقة التشغيل خطوة بخطوة

### 1) تثبيت الاعتمادات
```bash
npm install puppeteer cheerio
```

### 2) جمع الروابط + حفظ الصفحة الرئيسية
```bash
node scrape-elzero-assignments.js
```

**المتوقّع:**  
- توليد ملف `page-dump.html` للصفحة الرئيسية.  
- توليد ملف مثل `links.json` أو أي آلية حفظ للروابط (حسب السكربت).

### 3) عمل Dump لكل صفحة داخلية
```bash
node scrape-elzero-assignments-deep.js
```
**المتوقّع:**  
- إنشاء مجلد `dumps/` (لو مش موجود).  
- لكل صفحة تكليف، يتعمل ملف `page-dump.html` داخل `dumps/<task-slug>/`.

### 4) توليد README لكل تاسك
```bash
node generate-readmes.js
```
**المتوقّع:**  
- إنشاء مجلد لكل تاسك باسم منسّق (مثال: `07-If-Condition`).  
- داخل كل مجلد ملف `README.md` فيه:
  - العنوان
  - وصف كل تكليف
  - الأكواد (HTML/CSS/JS) مرفوعة في كود بلوكس
  - روابط الصور (إن وُجدت)

---

## 🧪 مثال شكل النتيجة (بعد التشغيل)

```
elzero-scraper/
├─ dumps/
│  ├─ 001-introduction/
│  │  └─ page-dump.html
│  ├─ 007-if-condition/
│  │  └─ page-dump.html
│  └─ ...
├─ 01-Introduction/
│  └─ README.md
├─ 07-If-Condition/
│  └─ README.md
├─ 08-Switch-Statement/
│  └─ README.md
├─ scrape-elzero-assignments.js
├─ scrape-elzero-assignments-deep.js
├─ generate-readmes.js
└─ links.json
```

داخل `07-If-Condition/README.md` مثلًا هتلاقي:

```markdown
# 07 - If Condition

## التكليف 01
(نص التكليف)
```js
// مثال كود إن وُجد
```

## التكليف 02
(نص التكليف + صور/روابط لو موجود)
```

---

## 📝 ملاحظات تقنية مهمة

- **Cheerio ESM/CommonJS:**  
  لو واجهت الخطأ:  
  `The requested module 'cheerio' does not provide an export named 'default'`  
  استعمل واحدة من دول:
  ```js
  // (أ) CommonJS
  const cheerio = require('cheerio');
  const $ = cheerio.load(html);

  // (ب) ESM
  import { load } from 'cheerio';
  const $ = load(html);

  // أو
  import * as cheerio from 'cheerio';
  const $ = cheerio.load(html);
  ```

- **Selectors:**  
  المحتوى الأساسي داخل `.base-content`. لو تغير الـ DOM في المستقبل، حدّث السلكتورز.

- **تأخير/انتظار الصفحات:**  
  مع Puppeteer يفضّل استخدام `waitUntil: 'networkidle0'` أو انتظار عناصر محددة قبل جلب الـ HTML.

- **الأسماء المنسّقة:**  
  استخدم دالة لتنظيف العنوان وتكوينه بالشكل `NN-Title-Case` مع أرقام padded.

---

## 🔐 إخلاء مسؤولية واستخدام عادل
- السكربت لأغراض تعليمية وتنظيمية.  
- احترم حقوق الموقع، وتجنّب الضغط الزائد على الخوادم.  
- لا تشارك نُسخ المحتوى علنًا بدون إذن صاحب المحتوى.

---

## 💬 مقولة ملهمة
> "الأتمتة بتكسبك وقت مش بس في التنفيذ، لكن كمان في إعادة الاستخدام — تبني مرة وتكسب كل مرة."

---

## 💡 نصائح
- شغّل السكربت على دفعات لو النت بطيء.  
- احتفظ بنسخة من `dumps/`—مفيدة لو عايز تعيد توليد الـ README بدون ما تزور الموقع تاني.  
- لو فيه صفحة فيها عناصر ديناميكية، زوّد وقت الانتظار أو استهدف عنصر ثابت قبل السحب.  
- فعّل الـ logging (console.info/warn/error) عشان تتبع التقدم والمشاكل.  
- استخدم `try/catch` حوالين كل صفحة لضمان إن البروسس تكمل حتى لو صفحة فشلت.

---

## 👤 خاتمة عني
أنا **مصطفى عبد الناعم** — MEAN Stack Developer، مدرب برمجة وتطوير ذات، ومؤسس **Code Journey**.  
شغفي تنظيم الشغل وبناء أدوات تساعدني (وتساعد الفريق) ننجز أسرع بجودة أعلى.

---

## 📬 طرق التواصل
- **Email:** mnaeam10@gmail.com
- **LinkedIn:** https://linkedin.com/in/mostafanaeam  
- **GitHub:** https://github.com/MostafaNaeam  

