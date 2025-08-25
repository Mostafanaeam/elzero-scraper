import puppeteer from "puppeteer";

const BASE_URL = "https://elzero.org/category/assignments/javascript-bootcamp-assignments/";

const test = async () => {
  const browser = await puppeteer.launch({ headless: false }); // افتح المتصفح قدامك
  const page = await browser.newPage();
  await page.goto(BASE_URL, { waitUntil: "networkidle2" });

  await page.screenshot({ path: "elzero.png", fullPage: true });

  console.log("✅ Screenshot saved as elzero.png");
};

test();
