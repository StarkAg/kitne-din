// Makes the icons and the share pictures. Run by hand after changing a colour or a headline:
//   PLAYWRIGHT=/path/to/playwright-core node scripts/art.mjs
import { writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright-core");
const browser = await chromium.launch({ channel: "chrome" });
const J = "#1238C9", A = "#D6002A", Y = "#FFD91A", K = "#14151A";

const icon = (round) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><clipPath id="c"><rect width="64" height="64" rx="${round}"/></clipPath><g clip-path="url(#c)"><path fill="${J}" d="M0 0h32v64H0z"/><path fill="${A}" d="M32 0h32v64H32z"/></g><path fill="none" stroke="#fff" stroke-width="6.5" d="M17 14.500h30M17 26h30M24 14.500c18 0 18 23 0 23h-5L38 54"/></svg>`.replaceAll("14.500", "14.5");
await writeFile("public/favicon.svg", icon(10));
for (const [file, size] of [["public/icon-512.png", 512], ["public/apple-touch-icon.png", 180]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>*{margin:0}svg{display:block;width:100vw}</style>${icon(0)}`);
  await page.screenshot({ path: file });
  await page.close();
}

const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const FONT = `<link href="https://fonts.googleapis.com/css2?family=Khand:wght@700&display=block" rel="stylesheet">`;
const card = async (file, title, brand, tag) => {
  await page.setContent(`<!doctype html>${FONT}<style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#fff;color:${K};font:700 60px/1 Khand;overflow:hidden}
  header{height:230px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}h1{font-size:118px;line-height:1;padding-top:14px}
  .f{display:grid;grid-template-columns:1fr 1fr;height:400px;color:#fff}.f div{display:grid;place-items:center;font-size:190px;padding-top:24px}.f div:first-child{background:${J}}.f div:last-child{background:${A}}
  b{position:absolute;left:600px;top:430px;translate:-50% -50%;background:${Y};color:${K};padding:22px 30px 12px;border-radius:8px;font-size:64px;white-space:nowrap}i{position:absolute;font-style:normal;color:#fff;left:0;right:0;bottom:18px;text-align:center;font-size:44px}</style>
  <header><h1>${title}</h1></header><div class="f"><div>Jio</div><div>Airtel</div></div><b>${tag}</b><i>${brand}</i>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: file });
};
await card("public/og.png", "Jio या Airtel, सस्ता कौन?", "सही रिचार्ज", "VS");
await card("public/og-en.png", "Jio or Airtel, who is cheaper?", "Sahi Recharge", "VS");
await card("public/og-check.png", "लुट रहे हो या बचा रहे हो?", "सही रिचार्ज", "?");

// Hindi words for the per-plan pictures, which are drawn on the server where Hindi letters cannot be shaped.
const word = async (file, text, colour, size) => {
  await page.setContent(`<!doctype html>${FONT}<style>*{margin:0}span{display:inline-block;font:700 ${size}px/1.3 Khand;color:${colour};padding-top:${size * 0.12}px}</style><span>${text}</span>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  await page.locator("span").screenshot({ path: file, omitBackground: true });
};
await word("assets/cheaper.png", "सस्ता", K, 72);
await word("assets/brand.png", "सही रिचार्ज", K, 72);
await browser.close();
