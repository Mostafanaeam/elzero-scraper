import fs from "fs";
import puppeteer from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";

puppeteer.use(StealthPlugin());

async function scrape() {
  const browser = await puppeteer.launch({
    headless: false, // خليه ظاهر علشان تتابع
    defaultViewport: null,
    args: ["--start-maximized"],
  });

  const page = await browser.newPage();
  await page.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) " +
      "AppleWebKit/537.36 (KHTML, like Gecko) " +
      "Chrome/115.0.0.0 Safari/537.36"
  );

  const url = "https://elzero.org/category/assignments/javascript-bootcamp-assignments/";
  await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });

  // ✅ استنى 5 ثواني
  await new Promise(resolve => setTimeout(resolve, 5000));

  // 🖼️ خد Screenshot علشان نشوف إيه اللي بيظهر
  await page.screenshot({ path: "page-screenshot.png", fullPage: true });

  // 💾 اعمل dump للـ HTML في ملف
  const html = await page.content();
  fs.writeFileSync("page-dump.html", html, "utf-8");
  console.log("📸 Screenshot + HTML dump saved!");
}

scrape();
