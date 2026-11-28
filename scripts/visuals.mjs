import { readFile } from "node:fs/promises";
import sharp from "sharp";

const profile = JSON.parse(await readFile(new URL("../app/profile.json", import.meta.url), "utf8"));
const escape = text => text.replace(/[<>&"']/g, c => ({ "<":"&lt;", ">":"&gt;", "&":"&amp;", '"':"&quot;", "'":"&apos;" }[c]));
const source = "public/images/biki-water.webp";
const plaque = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <rect x="52" y="110" width="550" height="400" rx="32" fill="#f5feff" fill-opacity=".95" stroke="white" stroke-width="3"/>
  <rect x="94" y="158" width="198" height="33" rx="17" fill="#173c55"/>
  <text x="113" y="181" font-family="DejaVu Sans" font-size="16" font-weight="bold" letter-spacing="2" fill="white">PORTFOLIO</text>
  <text x="91" y="296" font-family="DejaVu Serif" font-size="67" letter-spacing="-4" fill="#0c3a60">${escape(profile["[YOUR NAME]"])}</text>
  <text x="90" y="378" font-family="DejaVu Serif" font-style="italic" font-size="65" letter-spacing="-4" fill="#117953">${escape(profile["[YOUR ROLE]"])}.</text>
  <path d="M94 426H548" stroke="#b3d4d8"/><text x="94" y="465" font-family="DejaVu Sans" font-size="19" fill="#31566c">Projects  ·  Skills  ·  Contact</text>
</svg>`);
const sphere = await sharp("public/images/water-sphere.webp").resize(525,525).png().toBuffer();
await sharp(source).resize(1200,630,{fit:"cover"}).composite([{input:sphere,left:637,top:35},{input:plaque}]).jpeg({quality:88}).toFile("public/social-preview.jpg");
