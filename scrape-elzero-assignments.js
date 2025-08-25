// scrape-elzero-assignments.js
import fs from "fs";
import * as cheerio from "cheerio";

async function scrape() {
  // اقرأ الـ HTML من الملف اللي انت حفظته
  const html = fs.readFileSync("page-dump.html", "utf-8");
  const $ = cheerio.load(html);

  let content = "# JavaScript Bootcamp Assignments\n\n";

  $(".assignment-box").each((i, el) => {
    const title = $(el).find("a.link").text().trim();
    const link = $(el).find("a.link").attr("href");
    const count = $(el).find("p").text().trim();
    const lessons = $(el).find(".details strong").map((i, s) => $(s).text()).get();

    content += `### ${i + 1}. [${title}](${link})\n`;
    content += `- ${count}\n`;
    content += `- Lessons: ${lessons[0]} → ${lessons[1]}\n\n`;
  });

  fs.writeFileSync("README.md", content);
  console.log("✅ README.md اتعمل بنجاح");
}

scrape();
