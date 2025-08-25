// scrape-elzero-assignments-puppeteer.js

import puppeteer from "puppeteer";
import fs from "fs";

const BASE_URL = "https://elzero.org/category/assignments/javascript-bootcamp-assignments/";

async function scrapeAssignments() {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(BASE_URL, { waitUntil: "networkidle2" });

  let result = "# JavaScript Bootcamp Assignments\n\n";

  // انتظر العناصر تظهر
  await page.waitForSelector(".category-assignments-content h3 a");

  // جمع روابط الأقسام
  const sectionLinks = await page.$$eval(
    ".category-assignments-content h3 a",
    (links) =>
      links.map((a) => ({
        title: a.innerText.trim(),
        url: a.href,
      }))
  );

  // زيارة كل قسم
  for (let section of sectionLinks) {
    result += `## ${section.title}\n`;
    result += `Link: [${section.title}](${section.url})\n\n`;

    const sectionPage = await browser.newPage();
    await sectionPage.goto(section.url, { waitUntil: "networkidle2" });

    // انتظر المحتوى
    await sectionPage.waitForSelector(".single-assignments-content");

    const tasks = await sectionPage.$$eval(
      ".single-assignments-content li, .single-assignments-content p",
      (els) => els.map((el) => el.innerText.trim()).filter((t) => t.length > 0)
    );

    if (tasks.length > 0) {
      tasks.forEach((t) => {
        result += `- ${t}\n`;
      });
    } else {
      result += "_No tasks found_\n";
    }

    result += `\n`;
    await sectionPage.close();
  }

  await browser.close();

  fs.writeFileSync("README.md", result, "utf-8");
  console.log("✅ README.md created with all assignments (via Puppeteer)!");
}

scrapeAssignments();
