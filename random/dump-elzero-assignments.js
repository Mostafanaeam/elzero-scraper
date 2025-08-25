// dump-elzero-assignments.js
import fs from "fs";
import path from "path";
import puppeteer from "puppeteer";

async function scrape() {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  // افتح الصفحة الرئيسية
  await page.goto("https://elzero.org/category/assignments/javascript-bootcamp-assignments/", {
    waitUntil: "networkidle2",
  });

  // هات اللينكات
  const links = await page.$$eval(".assignment-box a.link", els =>
    els.map(a => ({
      title: a.textContent.trim(),
      href: a.href
    }))
  );

  // اعمل فولدر dumps
  const dumpsDir = path.join(process.cwd(), "dumps");
  fs.mkdirSync(dumpsDir, { recursive: true });

  // loop على اللينكات
  let index = 1;
  for (let { title, href } of links) {
    const taskPage = await browser.newPage();
    await taskPage.goto(href, { waitUntil: "networkidle2" });

    const html = await taskPage.content();

    // اسم نظيف للملف
    const cleanTitle = title.replace(/[\/\\?%*:|"<>]/g, "").replace(/\s+/g, "-");
    const filename = `${String(index).padStart(2, "0")}-${cleanTitle}.html`;

    fs.writeFileSync(path.join(dumpsDir, filename), html, "utf-8");

    console.log(`✅ Dumped: ${filename}`);

    await taskPage.close();
    index++;
  }

  await browser.close();
  console.log("🎉 كل الصفحات الداخلية اتعملها dump في فولدر dumps/");
}

scrape();
