# 📚 توثيق كامل لمشروع **Elzero Assignments Scraper**

> مشروع Node.js بيعمل أتمتة كاملة: يفتح موقع التكليفات، يحفظ كل صفحة HTML محليًا، وبعدين يحوّلها لملفات Markdown مرتّبة فيها كل “التكليفات”.

---

## فهرس

* [لمحة سريعة عن المشروع](#لمحة-سريعة-عن-المشروع)
* [الملفات والوظائف](#الملفات-والوظائف)
* [شرح تفصيلي سطر-بسطر](#شرح-تفصيلي-سطر-بسطر)

  * [`dump-elzero-assignments-stealth.js`](#dump-elzero-assignments-stealthjs)
  * [`scrape-elzero-assignments.js`](#scrape-elzero-assignmentsjs)
  * [`scrape-elzero-assignments-deep.js`](#scrape-elzero-assignments-deepjs)
  * [`generate-readmes.js`](#generate-readmesjs)
* [التقنيات والمكتبات المستخدمة](#التقنيات-والمكتبات-المستخدمة)
* [ما هو هذا البرنامج؟ وفي أي مجال؟](#ما-هو-هذا-البرنامج-وفي-أي-مجال)
* [شرح المجال (Web Scraping) باحتراف واعتبارات قانونية](#شرح-المجال-web-scraping-باحترام-واعتبارات-قانونية)
* [الليلة كلها… بشرح لطفل عمره 11 سنة](#الليلة-كلها-بشرح-لطفل-عمره-11-سنة)
* [نصائح لتعلّم المجال](#نصائح-لتعلّم-المجال)
* [مقولة](#مقولة)
* [خاتمة عنّي](#خاتمة-عنّي)

---

## لمحة سريعة عن المشروع

1. **تجميع الصفحات**: سكربت Puppeteer (مع Stealth) بيفتح صفحة قائمة التكليفات ويدخل كل رابط تكليف ويعمل **dump** للـ HTML داخل مجلد `dumps/`.
2. **تلخيص القائمة (اختياري)**: سكربت بسيط يقرأ **نسخة محلية** من الصفحة الرئيسية `page-dump.html` ويطلع قائمة مرتبة.
3. **تحويل الصفحات لملفات Markdown**: سكربت Cheerio يقرأ كل ملف HTML داخل `dumps/` ويستخرج “التكليفات” والصور والأكواد ويكتبها في `tasks/<اسم-الصفحة>/README.md`.

---

## الملفات والوظائف

* `dump-elzero-assignments-stealth.js`
  يفتح الموقع، يجمع كل الروابط، ثم يحفظ HTML لكل صفحة تكليف كملف داخل `dumps/`.

* `scrape-elzero-assignments.js` (اختياري)
  يقرأ `page-dump.html` (نسخة محلية من الرئيسية) ويولّد README عام فيه عناوين وروابط وعدد الدروس.

* `scrape-elzero-assignments-deep.js` (أرشيفي/اختياري)
  كان مرحلة تمهيدية لإنشاء مجلدات لكل تكليف وملف README مبدئي. لم يعد ضروري بعد وجود السكربتين الآخرين.

* `generate-readmes.js`
  يقرأ كل صفحة HTML داخل `dumps/` ويحوّلها إلى Markdown منسّق داخل `tasks/…/README.md`.

> **مهم:** في النسخة اللي كنت باعتها كان فيه أخطاء في الـ template strings داخل `generate-readmes.js`. بالأسفل هتلاقي **نسخة مصحّحة للتوثيق** مع شرح سطر-بسطر.

---

## شرح تفصيلي سطر-بسطر

### `dump-elzero-assignments-stealth.js`

> **نسخة مصحّحة للتوثيق:**

```js
// dump-elzero-assignments-stealth.js
import fs from "fs";                     // 1: استيراد نظام الملفات للقراءة/الكتابة
import path from "path";                 // 2: مسارات آمنة عبر الأنظمة
import puppeteer from "puppeteer-extra"; // 3: Puppeteer مع إضافات
import StealthPlugin from "puppeteer-extra-plugin-stealth"; // 4: إضافة تخفي

puppeteer.use(StealthPlugin());          // 5: تفعيل وضع التخفي

async function scrape() {                // 6: دالة async لأن Puppeteer أوامرها وعود (Promises)
  const browser = await puppeteer.launch({
    headless: false,                     // 7: false = فتح نافذة كروم حقيقية
    defaultViewport: null,               // 8: بدون تغيير في أبعاد العرض
  });
  const page = await browser.newPage();  // 9: فتح تاب/صفحة جديدة

  await page.setUserAgent(               // 10: تعيين User-Agent طبيعي
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
      "(KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36"
  );

  await page.goto(                       // 11: الذهاب لصفحة قائمة التكليفات
    "https://elzero.org/category/assignments/javascript-bootcamp-assignments/",
    { waitUntil: "networkidle2" }        // 12: انتظر هدوء الشبكة (مؤشرات التحميل)
  );

  const links = await page.$$eval(       // 13: نفّذ داخل المتصفح: اجمع كل الروابط
    ".assignment-box a.link",
    els => els.map(a => ({               // 14: رجّع مصفوفة {title, href}
      title: a.textContent.trim(),
      href: a.href
    }))
  );

  console.log(`📌 جبت ${links.length} لينك`); // 15: طباعة عدد الروابط

  const dumpsDir = path.join(process.cwd(), "dumps"); // 16: مسار مجلد الحفظ
  fs.mkdirSync(dumpsDir, { recursive: true });        // 17: إنشاء المجلد لو مش موجود

  let index = 1;                                      // 18: عدّاد للملفات
  for (const { title, href } of links) {              // 19: لفّ على كل رابط تكليف
    console.log(`➡ بفتح: ${href}`);                  // 20: طباعة الرابط الحالي
    const taskPage = await browser.newPage();         // 21: فتح تاب جديدة للتكليف
    await taskPage.goto(href, { waitUntil: "networkidle2" }); // 22: الذهاب لصفحة التكليف
    const html = await taskPage.content();            // 23: قراءة HTML كامل

    const cleanTitle = title                           // 24: تنظيف العنوان للاسم
      .replace(/[\/\\?%*:|"<>]/g, "")
      .replace(/\s+/g, "-");
    const filename = `${String(index).padStart(2, "0")}-${cleanTitle}.html`; // 25: اسم ملف مرتب

    fs.writeFileSync(path.join(dumpsDir, filename), html, "utf-8"); // 26: حفظ HTML
    console.log(`✅ Dumped: ${filename}`);                            // 27: تأكيد الحفظ
    await taskPage.close();                                           // 28: غلق التاب
    index++;                                                          // 29: زوّد العدّاد
    await new Promise(r => setTimeout(r, 1500));                      // 30: تهدئة 1.5 ثانية
  }

  await browser.close();                                // 31: غلق المتصفح
  console.log("🎉 كل الصفحات الداخلية اتعملها dump في فولدر dumps/"); // 32: رسالة نجاح
}

scrape();                                               // 33: تشغيل الدالة
```

> **ملاحظات وأخطاء شائعة أصلحتها هنا:**
>
> * استخدم دائمًا backticks في رسائل الـ `console.log` اللي فيها `${}`.
> * أضفت تأخير بسيط بين الطلبات لحسن السلوك تجاه السيرفر.

---

### `scrape-elzero-assignments.js`

> **نسخة مصحّحة للتوثيق:**

```js
// scrape-elzero-assignments.js
import fs from "fs";                    // 1
import * as cheerio from "cheerio";     // 2: تحميل HTML ومعالجته كـ DOM

async function scrape() {               // 3
  const html = fs.readFileSync("page-dump.html", "utf-8"); // 4: قراءة نسخة محلية من الصفحة الرئيسية
  const $ = cheerio.load(html);         // 5: تحميل المحتوى في Cheerio

  let content = "# JavaScript Bootcamp Assignments\n\n"; // 6: بداية ملف README

  $(".assignment-box").each((i, el) => {              // 7: لكل تكليف في الصفحة
    const title = $(el).find("a.link").text().trim(); // 8: العنوان
    const link = $(el).find("a.link").attr("href");   // 9: الرابط
    const count = $(el).find("p").text().trim();      // 10: عدد التكليفات الظاهر
    const lessons = $(el)
      .find(".details strong")
      .map((i, s) => $(s).text())
      .get();                                         // 11: أرقام الدروس (من/إلى)

    content += `### ${i + 1}. [${title}](${link})\n`; // 12: سطر عنوان داخل README
    content += `- ${count}\n`;                        // 13: سطر عدد التكليفات
    content += `- Lessons: ${lessons[0]} → ${lessons[1]}\n\n`; // 14: نطاق الدروس
  });

  fs.writeFileSync("README.md", content);             // 15: حفظ README في الجذر
  console.log("✅ README.md اتعمل بنجاح");            // 16
}

scrape();                                             // 17
```

---

### `scrape-elzero-assignments-deep.js` (أرشيفي/تمهيدي)

> **نسخة مصحّحة للتوثيق:**

```js
// scrape-elzero-assignments-deep.js
import fs from "fs";                     // 1
import path from "path";                 // 2
import * as cheerio from "cheerio";      // 3

async function scrape() {                // 4
  const html = fs.readFileSync("page-dump.html", "utf-8"); // 5
  const $ = cheerio.load(html);          // 6

  const links = [];                      // 7
  $(".assignment-box a.link").each((i, el) => {  // 8
    links.push({
      title: $(el).text().trim(),        // 9
      href: $(el).attr("href"),          // 10
    });
  });

  for (const { title, href } of links) { // 11
    console.log(`➡ تجهيز: ${title}`);   // 12

    const folderName = title.replace(/[\/\\?%*:|"<>]/g, "-"); // 13
    fs.mkdirSync(folderName, { recursive: true });            // 14

    const content =
      `# ${title}\n\n` +
      `## Tasks\n\n` +
      `(لسه محتاجين Dump من صفحة ${href} عشان نجيب التاسكات)\n`; // 15: محتوى مبدئي
    fs.writeFileSync(path.join(folderName, "README.md"), content); // 16
  }

  console.log("✅ خلصنا: اتعملت فولدرات + README.md مبدئيًا"); // 17
}

scrape();                                               // 18
```

> **ملاحظة:** السكربت ده كان محطة وسط؛ بعد ما بقينا بنعمل dump لكل صفحة + توليد Markdown نهائي، تقدر تعتبره غير ضروري.

---

### `generate-readmes.js`

> **نسخة مصحّحة للتوثيق (المصدر اللي عندك كان فيه `template strings` غير مغلّفة بـ backticks):**

```js
// generate-readmes.js
import fs from "fs";                     // 1: نظام الملفات
import path from "path";                 // 2: مسارات آمنة
import * as cheerio from "cheerio";      // 3: تحليل HTML

const dumpsDir = path.resolve("dumps");  // 4: مجلد إدخال
const outDir = path.resolve("tasks");    // 5: مجلد إخراج

if (!fs.existsSync(outDir)) {            // 6: أنشئ مجلد الإخراج لو مش موجود
  fs.mkdirSync(outDir, { recursive: true });
}

function parseTaskPage(filePath) {       // 7: دالة لتحويل صفحة HTML واحدة إلى Markdown
  const html = fs.readFileSync(filePath, "utf8"); // 8
  const $ = cheerio.load(html);          // 9

  let md = "";                           // 10: ستور لنتيجة الـ Markdown

  $(".base-content h3").each((i, el) => {        // 11: كل عنوان داخل المحتوى
    const title = $(el).text().trim();           // 12
    if (!/التكليف/.test(title)) return;          // 13: نتعامل مع العناوين اللي فيها "التكليف"

    md += `# ${title}\n\n`;                       // 14: عنوان التكليف في Markdown

    const desc = $(el).nextAll(".text").first().text().trim(); // 15: أول عنصر .text بعد العنوان
    if (desc) {
      md += `**الوصف:**\n${desc}\n\n`;           // 16: أضف الوصف
    }

    const points = $(el).nextAll("ul.points").first(); // 17: قائمة النقاط (إن وجدت)
    if (points.length) {
      md += `**النقاط:**\n`;                     // 18
      points.find("li").each((_, li) => {        // 19
        md += `- ${$(li).text().trim()}\n`;      // 20
      });
      md += `\n`;                                 // 21
    }

    const codeBlock = $(el).nextAll(".code-toolbar").first().find("pre code"); // 22: كتلة الكود
    const code = codeBlock.text().trim();         // 23
    if (code) {
      const pre = codeBlock.closest("pre");       // 24: عنصر <pre> لمعرفة اللغة
      const classAttr = pre.attr("class") || "";  // 25
      const langMatch = classAttr.match(/language-([\w-]+)/i); // 26: استخراج اللغة
      const lang = langMatch ? langMatch[1] : ""; // 27
      md += `**الكود:**\n\`\`\`${lang}\n${code}\n\`\`\`\n\n`; // 28: كود منسّق
    }

    const img = $(el).nextAll("img").first().attr("src"); // 29: أول صورة بعد العنوان
    if (img) {
      md += `**الصورة:**\n![screenshot](${img})\n\n`;     // 30: إدراج الصورة
    }

    md += `---\n\n`;                           // 31: فاصل بين التكليفات
  });

  if (!md.trim()) {                            // 32: لو مفيش تكليفات
    md = "_No tasks found_";                   // 33
  }

  return md;                                   // 34
}

fs.readdirSync(dumpsDir).forEach((file) => {   // 35: لكل ملف HTML داخل dumps/
  if (!file.endsWith(".html")) return;         // 36: تجاهل غير HTML
  const filePath = path.join(dumpsDir, file);  // 37

  const mdContent = parseTaskPage(filePath);   // 38: حوّل الصفحة إلى Markdown

  const folderName = path.basename(file, ".html");      // 39: اسم مجلد الناتج
  const taskFolder = path.join(outDir, folderName);     // 40
  if (!fs.existsSync(taskFolder)) {
    fs.mkdirSync(taskFolder, { recursive: true });      // 41: أنشئ مجلد الناتج
  }

  fs.writeFileSync(path.join(taskFolder, "README.md"), mdContent, "utf8"); // 42: اكتب README
  console.log(`✅ Generated README for ${folderName}`);  // 43
});

console.log("🎉 Done! كل التكليفات اتولدت.");            // 44
```

> **المشاكل اللي كانت عندك واتحلّت هنا:**
>
> * كل سطور `md += ...` بقت جوّه backticks \`...\` بدل نصوص غير صحيحة.
> * بلوكات الكود في Markdown اتكتبت بالشكل الصحيح:
>
>   ````md
>   **الكود:**
>   ```js
>   // code here
>   ````
>
>   ```
>   ```

---

## التقنيات والمكتبات المستخدمة

* **Node.js**: بيشغّل JavaScript خارج المتصفح لبناء أدوات وسكربتات.
* **Puppeteer Extra + Stealth Plugin**: Puppeteer هو متصفح كروم آلي. إضافة **Stealth** بتقلّل بصمات الأتمتة عشان ما يتمش حظرك بسهولة.
* **Cheerio**: مكتبة بتخلّيك تتعامل مع HTML كأنه DOM (زي jQuery) لكن على السيرفر—تختار عناصر بالـ selectors وتستخرج نصوص/خصائص.
* **fs / path** (من Node): للقراءة/الكتابة على الملفات وبناء مسارات آمنة عبر الأنظمة.
* **Markdown**: تنسيق نصي بسيط لكتابة وثائق قابلة للقراءة على GitHub/VSCode إلخ.
* **CSS Selectors**: لاختيار العناصر من الصفحة (مثلاً `.assignment-box a.link`, `.base-content h3`).

---

## ما هو هذا البرنامج؟ وفي أي مجال؟

* **ما هو؟**
  نظام صغير لاستخلاص صفحات “التكليفات” من موقع Elzero (نسخ HTML)، ثم بناء ملفات **README.md** منسّقة لكل صفحة تحتوي على عناوين التكليفات، أوصافها، القوائم، الصور، وكتل الأكواد.

* **المجال:**
  ده من صميم **Web Scraping / Automation** (أتمتة تصفّح الويب واستخراج البيانات).

* **الفائدة العملية:**

  * توثيق محتوى تعليمي للاطلاع أو الأرشفة.
  * إعداد مواد مرجعية للعمل بلا إنترنت.
  * تحويل صفحات HTML إلى Markdown قابلة للبحث والمشاركة.

> ⚠️ **تنبيه:** راعِ دائمًا شروط الاستخدام للموقع، واحترم الملكية الفكرية.

---

## شرح المجال (Web Scraping) باحترام واعتبارات قانونية

**Web Scraping** هو كتابة سكربتات تزور صفحات الويب وتقرأ محتواها تلقائيًا بدل التصفّح اليدوي.
**الأدوات**: Headless browsers (Puppeteer/Playwright)، أو HTTP clients، و HTML parsers (Cheerio/BeautifulSoup).

**سيناريوهات مفيدة**:

* أرشفة صفحات تعليمية للاستخدام الشخصي.
* جمع أسعار ومنتجات للمقارنة (لو مسموح).
* استخراج بيانات منظّمة من مواقع لا توفر API.

**أفضل ممارسات**:

* التزام **robots.txt** وسياسات الموقع.
* احترام **حقوق النشر** وعدم إعادة توزيع المحتوى بدون إذن.
* إضافة **تأخير** بين الطلبات، وعدم إرهاق السيرفر.
* استخدام **Caching** لتقليل الزيارات.

---

## الليلة كلها… بشرح لطفل عمره 11 سنة

تخيّل عندك **روبوت صغير** بيفتح المواقع بدل ما تفتحها أنت، ويصوّر الصفحة ويحفظها، وبعد كده **يرتب الكلام** ويكتبه في كراسة جميلة.
الروبوت هنا اسمه **Puppeteer**: يدخل على صفحة، يدوس على الروابط، ويحفظ الورق (الصفحات).
وبعدين ييجي صاحبه **Cheerio**: يقرا الورق ويستخرج أهم الأسئلة والصور والكود، ويرتبهم في **ملف** اسمه `README.md` عشان تقراه بسهولة.
الفكرة كلها: بدل ما تعمل شغل متكرر بإيدك، خليه **أوتوماتيك**! 🎯

---

## نصائح لتعلّم المجال

1. تعلّم **JavaScript/Node.js** كويس (Promises, async/await, modules).
2. افهم **DOM + CSS selectors**: إزاي تختار عناصر من الصفحة.
3. جرّب **Puppeteer** و **Playwright**: افتح صفحات، اكتب `$$eval`, `goto`, `waitForSelector`.
4. استخدم **Cheerio** للتحليل السريع لملفات HTML.
5. اقرأ عن **الاعتبارات القانونية** و**سلوكيات الزائر الجيد** (Delays, Caching).
6. درّب نفسك على مشاريع صغيرة:

   * استخراج المقالات من مدونة معيّنة.
   * حفظ صور من جاليري (لو مسموح).
   * تحويل HTML → Markdown.

---

## مقولة

> **“الأتمتة مش بس أسرع — هي بتخليك تركز على المهم.”**
> كل دقيقة بتوفّرها سكربتاتك، هي دقيقة تقدر تتعلّم فيها حاجة جديدة.

---

## خاتمة عنّي

أنا **Mostafa Naeam** صاحب هذا المشروع، بحب أبني **أدوات صغيرة ذكية** تخلّيني أخلّص شغل كتير بدقّة وفي وقت أقل.
بآمن إن التوثيق الجيّد جزء من جودة الكود—عشان كده حاولت أخلي السكربت **واضح**، **قابل للتطوير**، و**سهل الاستخدام**.
لو عندك أي اقتراح لتحسين الاستخلاص أو تنسيقات الـ Markdown، أنا دايمًا متحمّس للتطوير المستمر. 🚀

**شكرًا لوقتك.**
