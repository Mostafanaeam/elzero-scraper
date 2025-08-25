// scrape-elzero-assignments-deep.js
import fs from "fs";
import path from "path";
import * as cheerio from "cheerio";

async function scrape() {
  // اقرأ HTML من الملف اللي حفظته قبل كده
  const html = fs.readFileSync("page-dump.html", "utf-8");
  const $ = cheerio.load(html);

  const links = [];
  $(".assignment-box a.link").each((i, el) => {
    links.push({
      title: $(el).text().trim(),
      href: $(el).attr("href")
    });
  });

  for (let { title, href } of links) {
    console.log(`➡️ تجهيز: ${title}`);

    // لحد هنا احنا عرفنا العناوين بس
    // لو عندك Dump تاني للصفحات الداخلية (اللي فيها التاسكات)،
    // هنعمل نفس الفكرة: نقرأ الـ HTML بتاعها ونستخرج الـ <li>.
    // مؤقتًا نكتب ملف فاضي لكل تاسك.

    const folderName = title.replace(/[\/\\?%*:|"<>]/g, "-");
    fs.mkdirSync(folderName, { recursive: true });

    let content = `# ${title}\n\n## Tasks\n\n(لسه محتاجين Dump من صفحة ${href} عشان نجيب التاسكات)\n`;
    fs.writeFileSync(path.join(folderName, "README.md"), content);
  }

  console.log("✅ خلصنا: اتعملت فولدرات + README.md مبدأيًا");
}

scrape();

