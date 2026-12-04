// Проверка сайта перед публикацией:  npm run build && npm run check
// Ошибки (✖) нужно исправить, предупреждения (!) — на твоё усмотрение.

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import sections from "../src/_data/sections.js";

const SITE = "_site";
const PREFIX = (process.env.PATH_PREFIX || "/").replace(/\/$/, ""); // "" или "/FitPack"
const errors = [];
const warns = [];
const err = (m) => errors.push(m);
const warn = (m) => warns.push(m);

const walk = (dir, ext) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p, ext) : p.endsWith(ext) ? [p] : [];
  });

/* ---------- 1. Шапки статей ---------- */
const files = walk("src/content", ".md");
const bySlug = new Map();
for (const f of files) {
  const rel = path.relative("src/content", f);
  const [sectionSlug] = rel.split(path.sep);
  const slug = path.basename(f, ".md");
  const { data } = matter.read(f);
  const where = `src/content/${rel}`;
  const section = sections.find((s) => s.slug === sectionSlug);

  if (!section) { err(`${where}: папка «${sectionSlug}» не описана в sections.js`); continue; }
  if (slug === "page") err(`${where}: адрес «page» зарезервирован под пагинацию`);
  bySlug.set(`${sectionSlug}/${slug}`, data);
  if (data.draft) continue;

  if (!data.title) err(`${where}: нет title`);
  if (!data.description) err(`${where}: нет description`);
  else if (data.description.length < 70 || data.description.length > 175)
    warn(`${where}: description ${data.description.length} симв. (лучше 120–160)`);
  if (data.title && data.title.length > 75) warn(`${where}: title ${data.title.length} симв. (лучше до 65)`);
  if (!data.updated) warn(`${where}: нет updated (дата обновления)`);
  if (data.cluster && !section.clusters.some((c) => c.slug === data.cluster))
    err(`${where}: тема «${data.cluster}» не описана в sections.js для раздела «${sectionSlug}»`);
  if (data.pillar && data.cluster !== slug)
    err(`${where}: у главной статьи темы имя файла должно совпадать с темой («${data.cluster}.md»)`);
  if (!data.faq?.length && data.type !== "tool") warn(`${where}: нет faq (блок «Частые вопросы» даёт расширенный сниппет)`);
  if (section.medical && !data.sources?.length && data.type !== "tool")
    warn(`${where}: тема про здоровье, но нет sources (источников)`);
  if (!data.cluster && section.clusters.length) warn(`${where}: не указана тема (cluster) — статья не попадёт в перелинковку`);
}
for (const [key, data] of bySlug) {
  for (const r of data.related || []) {
    const [s] = key.split("/");
    const exists = [...bySlug.keys()].some((k) => k.endsWith("/" + r));
    if (!exists) err(`src/content/${key}.md: в related указана несуществующая статья «${r}»`);
  }
}

/* ---------- 2. Собранные страницы ---------- */
if (!fs.existsSync(SITE)) {
  err("Нет папки _site. Сначала выполни: npm run build");
} else {
  const pages = walk(SITE, ".html").filter((p) => !p.includes(`${SITE}${path.sep}pagefind`));
  const titles = new Map();
  const descs = new Map();
  const exists = (urlPath) => {
    let p = decodeURIComponent(urlPath.split("#")[0].split("?")[0]);
    if (PREFIX && p.startsWith(PREFIX + "/")) p = p.slice(PREFIX.length);
    else if (PREFIX && p === PREFIX) p = "/";
    const abs = path.join(SITE, p);
    return fs.existsSync(abs) && (fs.statSync(abs).isFile() || fs.existsSync(path.join(abs, "index.html")));
  };

  for (const file of pages) {
    const html = fs.readFileSync(file, "utf8");
    const url = "/" + path.relative(SITE, file).replace(/index\.html$/, "").replace(/\\/g, "/");
    const isRedirect = /http-equiv="refresh"/.test(html);
    const noindex = /<meta name="robots" content="noindex/.test(html);

    if (!isRedirect) {
      const h1s = (html.match(/<h1[\s>]/g) || []).length;
      if (h1s !== 1) err(`${url}: на странице ${h1s} заголовков H1 (должен быть один)`);
      if (!/<link rel="canonical"/.test(html)) err(`${url}: нет canonical`);
      if (/\[ВПИШИ/.test(html)) warn(`${url}: остались заглушки [ВПИШИ ...] — заполни до публикации`);
      if (/<img(?![^>]*\balt=)[^>]*>/.test(html)) err(`${url}: картинка без alt`);
      if (!noindex) {
        const t = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
        const d = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
        if (t) titles.set(t, [...(titles.get(t) || []), url]);
        if (d) descs.set(d, [...(descs.get(d) || []), url]);
      }
      if (/href="#"/.test(html)) err(`${url}: ссылка-заглушка href="#" (проверь products.yaml)`);
    }

    // внутренние ссылки
    for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const href = m[1];
      if (/^(https?:|mailto:|tel:|#|data:|javascript:)/.test(href)) continue;
      if (href.includes("{{") || href.includes("{%")) { err(`${url}: незакрытый шаблонный код в ссылке ${href}`); continue; }
      const target = href.startsWith("/") ? href : new URL(href, "http://x" + url).pathname;
      if (!exists(target)) err(`${url}: битая ссылка → ${href}`);
    }
  }
  for (const [t, urls] of titles) if (urls.length > 1) err(`Одинаковый title «${t}» на страницах: ${urls.join(", ")}`);
  for (const [d, urls] of descs) if (urls.length > 1) warn(`Одинаковый description на страницах: ${urls.slice(0, 4).join(", ")}${urls.length > 4 ? "…" : ""}`);
  if (!fs.existsSync(path.join(SITE, "sitemap.xml"))) err("Нет sitemap.xml");
  console.log(`Проверено страниц: ${pages.length}, статей (md): ${files.length}`);
}

for (const w of warns) console.log("  ! " + w);
for (const e of errors) console.log("  ✖ " + e);
console.log(errors.length ? `\nОшибок: ${errors.length}. Исправь их до публикации.` : `\nОшибок нет.${warns.length ? ` Предупреждений: ${warns.length}.` : ""}`);
process.exit(errors.length ? 1 : 0);
