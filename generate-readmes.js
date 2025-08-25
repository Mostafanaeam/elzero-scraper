// generate-readmes.js
import fs from "fs";
import path from "path";
import * as cheerio from "cheerio";


const dumpsDir = path.resolve("dumps");
const outDir = path.resolve("tasks");

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

function parseTaskPage(filePath) {
  const html = fs.readFileSync(filePath, "utf8");
  const $ = cheerio.load(html);

  let md = "";

  $(".base-content h3").each((i, el) => {
    const title = $(el).text().trim();
    if (!title.match(/التكليف/)) return;

    md += `# ${title}\n\n`;

    // الوصف
    const desc = $(el).nextAll(".text").first().text().trim();
    if (desc) {
      md += `**الوصف:**\n${desc}\n\n`;
    }

    // النقاط
    const points = $(el).nextAll("ul.points").first();
    if (points.length) {
      md += `**النقاط:**\n`;
      points.find("li").each((_, li) => {
        md += `- ${$(li).text().trim()}\n`;
      });
      md += "\n";
    }

    // الكود
    const code = $(el).nextAll(".code-toolbar").first().find("pre code").text().trim();
    if (code) {
      const lang = $(el).nextAll(".code-toolbar").first().find("pre").attr("class")?.replace("language-", "") || "";
      md += `**الكود:**\n\`\`\`${lang}\n${code}\n\`\`\`\n\n`;
    }

    // الصورة
    const img = $(el).nextAll("img").first().attr("src");
    if (img) {
      md += `**الصورة:**\n![screenshot](${img})\n\n`;
    }

    md += "---\n\n";
  });

  if (!md.trim()) {
    md = "_No tasks found_";
  }

  return md;
}

fs.readdirSync(dumpsDir).forEach((file) => {
  if (!file.endsWith(".html")) return;
  const filePath = path.join(dumpsDir, file);

  const mdContent = parseTaskPage(filePath);

  const folderName = path.basename(file, ".html");
  const taskFolder = path.join(outDir, folderName);
  if (!fs.existsSync(taskFolder)) {
    fs.mkdirSync(taskFolder, { recursive: true });
  }

  fs.writeFileSync(path.join(taskFolder, "README.md"), mdContent, "utf8");
  console.log(`✅ Generated README for ${folderName}`);
});

console.log("🎉 Done! كل التكليفات اتولدت.");
