import { readFile } from "node:fs/promises";
import sharp from "sharp";

const profile = JSON.parse(await readFile(new URL("../app/profile.json", import.meta.url), "utf8"));
const escape = text => text.replace(/[<>&"']/g, c => ({ "<":"&lt;", ">":"&gt;", "&":"&amp;", '"':"&quot;", "'":"&apos;" }[c]));
const source = "public/images/aero-hero.webp";
const orb = await sharp(source).extract({left:948,top:165,width:544,height:544}).resize(90,90).toBuffer();
const mask = Buffer.from('<svg width="90" height="90"><circle cx="45" cy="45" r="44.7" fill="white"/></svg>');
await sharp(orb).composite([{input:mask,blend:"dest-in"}]).png().toFile("public/orb.png");
const plaque = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <rect x="52" y="110" width="550" height="400" rx="32" fill="#f5feff" fill-opacity=".95" stroke="white" stroke-width="3"/>
  <rect x="94" y="158" width="198" height="33" rx="17" fill="#173c55"/>
  <text x="113" y="181" font-family="DejaVu Sans" font-size="16" font-weight="bold" letter-spacing="2" fill="white">PORTFOLIO</text>
  <text x="91" y="296" font-family="DejaVu Serif" font-size="67" letter-spacing="-4" fill="#0c3a60">${escape(profile["[YOUR NAME]"])}</text>
  <text x="90" y="378" font-family="DejaVu Serif" font-style="italic" font-size="65" letter-spacing="-4" fill="#117953">${escape(profile["[YOUR ROLE]"])}.</text>
  <path d="M94 426H548" stroke="#b3d4d8"/><text x="94" y="465" font-family="DejaVu Sans" font-size="19" fill="#31566c">Projects  ·  Skills  ·  Contact</text>
</svg>`);
await sharp(source).resize(1200,630,{fit:"cover"}).composite([{input:plaque}]).jpeg({quality:88}).toFile("public/social-preview.jpg");
