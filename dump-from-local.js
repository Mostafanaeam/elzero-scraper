// dump-from-local.js
import fs from "fs";
import path from "path";
import * as cheerio from "cheerio";

function scrape() {
  const html = fs.readFileSync("page-dump.html", "utf-8");
  const $ = cheerio.load(html);

  const links = [];
  $(".assignment-box a.link").each((i, el) => {
    links.push({
      title: $(el).text().trim(),
      href: $(el).attr("href"),
    });
  });

  const dumpsDir = path.join(process.cwd(), "dumps");
  fs.mkdirSync(dumpsDir, { recursive: true });

  let index = 1;
  for (let { title, href } of links) {
    const cleanTitle = title.replace(/[\/\\?%*:|"<>]/g, "").replace(/\s+/g, "-");
    const filename = `${String(index).padStart(2, "0")}-${cleanTitle}.html`;

    // لحد دلوقتي مش عندنا الصفحة الداخلية، فهسيب ملف placeholder
    const content = `<!-- TODO: احفظ dump يدوي من: ${href} -->`;

    fs.writeFileSync(path.join(dumpsDir, filename), content, "utf-8");
    console.log(`📄 Created placeholder: ${filename}`);
    index++;
  }

  console.log("✅ خلصنا: اتعملت ملفات placeholder في dumps/");
}

scrape();
