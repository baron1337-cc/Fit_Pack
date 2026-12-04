// Создаёт заготовку новой статьи с правильной шапкой.
//
//   npm run new -- sportpit kreatin "Креатин: что это и как принимать"
//   npm run new -- sportpit kreatin "Креатин" --pillar      (главная статья темы)
//   npm run new -- pohudenie mify "Правда ли, что углеводы после 18:00 — зло?" --type=myth
//
// Что получится: src/content/<раздел>/<адрес-из-названия>.md

import fs from "node:fs";
import path from "node:path";
import sections from "../src/_data/sections.js";

const args = process.argv.slice(2);
const flags = args.filter((a) => a.startsWith("--"));
const [sectionSlug, clusterSlug, ...titleParts] = args.filter((a) => !a.startsWith("--"));
const title = titleParts.join(" ").trim();
const isPillar = flags.includes("--pillar");
const type = (flags.find((f) => f.startsWith("--type=")) || "--type=guide").split("=")[1];

const fail = (m) => { console.error("\n" + m + "\n"); process.exit(1); };

const section = sections.find((s) => s.slug === sectionSlug);
if (!section) fail(`Нет раздела «${sectionSlug}». Доступные: ${sections.map((s) => s.slug).join(", ")}`);
if (!title) fail('Использование: npm run new -- <раздел> <тема> "Заголовок статьи" [--pillar] [--type=best]');
const cluster = section.clusters.find((c) => c.slug === clusterSlug);
if (section.clusters.length && !cluster && clusterSlug !== "-")
  fail(`Нет темы «${clusterSlug}» в разделе «${sectionSlug}». Доступные: ${section.clusters.map((c) => c.slug).join(", ")}\n(поставь «-», если статья без темы)`);

const MAP = { а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"e",ж:"zh",з:"z",и:"i",й:"j",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"h",ц:"c",ч:"ch",ш:"sh",щ:"sch",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya" };
const slugify = (t) =>
  t.toLowerCase().split("").map((ch) => MAP[ch] ?? ch).join("")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70).replace(/-$/, "");

const slug = isPillar ? clusterSlug : slugify(title);
const file = path.join("src", "content", sectionSlug, `${slug}.md`);
if (fs.existsSync(file)) fail(`Файл уже есть: ${file}`);
fs.mkdirSync(path.dirname(file), { recursive: true });

const today = new Date().toISOString().slice(0, 10);
const q = (s) => JSON.stringify(s);
const body = `---
title: ${q(title)}
description: "Опишите статью в 120–160 символах: что узнает читатель и чем это ему поможет."
lead: "Одно-два предложения под заголовком: о чём статья и для кого."
type: ${type}
${cluster ? `cluster: ${clusterSlug}\n` : ""}${isPillar ? "pillar: true\n" : ""}date: ${today}
updated: ${today}
draft: true            # когда статья готова, удалите эту строку
verdict: "Главный вывод в 1–2 предложениях: его читают в блоке «Коротко»."
facts:
  - { k: "Параметр", v: "значение" }
# related: [slug-другой-статьи]     # 1–3 статьи, которые стоит прочитать дальше
# keywords: [креатин, моногидрат]   # помогает автоподбору «Что почитать дальше»
faq:
  - q: "Вопрос читателя?"
    a: "Короткий ответ в 1–3 предложения."
sources:
  - { title: "Название исследования или рекомендации", url: "https://" }
---

Вступление: 2–3 предложения, зачем читать дальше.

## Первый подзаголовок

Текст.

## Второй подзаголовок

Текст. Карточка товара из products.yaml вставляется так:

{% product "kreatin-primer" %}

{% callout "tip", "Совет" %}
Текст совета. Виды: note (заметка), tip (совет), warn (предупреждение).
{% endcallout %}
`;
fs.writeFileSync(file, body);
console.log(`\nГотово: ${file}\nАдрес на сайте: /${sectionSlug}/${slug}/\nПока стоит draft: true — статья не публикуется.\n`);
