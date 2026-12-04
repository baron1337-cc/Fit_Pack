import { HtmlBasePlugin } from "@11ty/eleventy";
import markdownIt from "markdown-it";
import anchor from "markdown-it-anchor";
import * as yaml from "js-yaml";
import sections from "./src/_data/sections.js";
import site from "./src/_data/site.js";

const PAGE_SIZE = 24; // статей на одной странице раздела

// Подборки — сквозной раздел для «денежных» статей (лучшее / сравнения / обзоры)
const HUB = {
  slug: "podborki",
  title: "Подборки и обзоры",
  description:
    "Что выбрать: рейтинги, сравнения и обзоры спортивного питания, инвентаря и экипировки.",
  types: ["best", "compare", "review"],
};

const TYPE_LABELS = {
  guide: "Руководство",
  best: "Подборка",
  compare: "Сравнение",
  review: "Обзор",
  faq: "Вопрос-ответ",
  program: "Программа",
  myth: "Разбор мифа",
  tool: "Калькулятор",
};

const toDate = (v) => (v instanceof Date ? v : new Date(v));
const freshness = (a) => toDate(a.data.updated || a.data.date || 0).getTime();

export default function (eleventyConfig) {
  /* ---------- Markdown ---------- */
  const md = markdownIt({
    html: true,
    typographer: true,
    quotes: ["«", "»", "„", "“"],
  });
  const slugify = eleventyConfig.getFilter("slugify");
  md.use(anchor, { slugify, tabIndex: false });
  eleventyConfig.setLibrary("md", md);

  eleventyConfig.addDataExtension("yaml", (contents) => yaml.load(contents));
  eleventyConfig.addPlugin(HtmlBasePlugin); // сам подставляет /FitPack/ перед ссылками, когда сайт в подпапке
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });
  eleventyConfig.addWatchTarget("src/assets/css/");

  /* ---------- Коллекции ---------- */
  const published = (api) =>
    api.getFilteredByTag("article").filter((a) => !a.data.draft).sort((a, b) => freshness(b) - freshness(a));

  eleventyConfig.addCollection("articles", published);
  eleventyConfig.addCollection("staticPages", (api) => api.getFilteredByTag("staticPage"));

  // Списки (страницы разделов + «Подборки») с пагинацией
  eleventyConfig.addCollection("listPages", (api) => {
    const articles = published(api);
    const lists = [
      ...sections.map((s) => ({
        ...s,
        kind: "section",
        items: articles.filter((a) => a.data.section === s.slug),
      })),
      {
        ...HUB,
        kind: "hub",
        clusters: [],
        items: articles.filter((a) => HUB.types.includes(a.data.type)),
      },
    ];
    const out = [];
    for (const list of lists) {
      const total = Math.max(1, Math.ceil(list.items.length / PAGE_SIZE));
      const urlOf = (n) => (n === 1 ? `/${list.slug}/` : `/${list.slug}/page/${n}/`);
      for (let n = 1; n <= total; n++) {
        out.push({
          list,
          number: n,
          total,
          count: list.items.length,
          url: urlOf(n),
          prev: n > 1 ? urlOf(n - 1) : null,
          next: n < total ? urlOf(n + 1) : null,
          items: list.items.slice((n - 1) * PAGE_SIZE, n * PAGE_SIZE),
        });
      }
    }
    return out;
  });

  /* ---------- Фильтры ---------- */
  const fmt = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" });
  eleventyConfig.addFilter("dateRu", (d) => fmt.format(toDate(d)));
  eleventyConfig.addFilter("isoDate", (d) => toDate(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("typeLabel", (t) => TYPE_LABELS[t] || TYPE_LABELS.guide);
  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));
  eleventyConfig.addFilter("sectionBy", (slug) => sections.find((s) => s.slug === slug));
  eleventyConfig.addFilter("clusterTitle", (sectionSlug, clusterSlug) =>
    sections.find((s) => s.slug === sectionSlug)?.clusters.find((c) => c.slug === clusterSlug)?.title);
  eleventyConfig.addFilter("ofTypes", (articles, types) => articles.filter((a) => types.includes(a.data.type)));
  eleventyConfig.addFilter("countIn", (articles, sectionSlug) =>
    articles.filter((a) => a.data.section === sectionSlug).length);

  eleventyConfig.addFilter("readingTime", (html) => {
    const words = String(html || "").replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 180));
  });

  // Оглавление из заголовков H2
  eleventyConfig.addFilter("toc", (html) => {
    const out = [];
    const re = /<h2[^>]*\sid="([^"]+)"[^>]*>(.*?)<\/h2>/gis;
    let m;
    while ((m = re.exec(String(html || "")))) {
      out.push({ id: m[1], text: m[2].replace(/<[^>]*>/g, "").replace(/\s*#\s*$/, "").trim() });
    }
    return out;
  });

  // Главная статья темы (pillar)
  eleventyConfig.addFilter("pillarOf", (articles, section, cluster) =>
    articles.find((a) => a.data.pillar && a.data.section === section && a.data.cluster === cluster));

  // Все статьи темы
  eleventyConfig.addFilter("inCluster", (articles, section, cluster) =>
    articles.filter((a) => a.data.section === section && a.data.cluster === cluster && !a.data.pillar));

  // Похожие статьи: сначала та же тема, потом тот же раздел, плюс совпадение по тегам
  eleventyConfig.addFilter("relatedTo", (articles, pageUrl, n = 4) => {
    const me = articles.find((a) => a.url === pageUrl);
    if (!me) return [];
    const myTags = new Set(me.data.keywords || []);
    return articles
      .filter((a) => a.url !== pageUrl)
      .map((a) => {
        let score = 0;
        if (a.data.section === me.data.section) score += 1;
        if (me.data.cluster && a.data.cluster === me.data.cluster) score += 3;
        for (const k of a.data.keywords || []) if (myTags.has(k)) score += 1;
        return { a, score };
      })
      .filter((x) => x.score > 0)
      .sort((x, y) => y.score - x.score || freshness(y.a) - freshness(x.a))
      .slice(0, n)
      .map((x) => x.a);
  });

  // Связанные статьи, которые автор указал вручную: related: [slug, slug]
  eleventyConfig.addFilter("pick", (articles, slugs) =>
    (slugs || []).map((s) => articles.find((a) => a.fileSlug === s)).filter(Boolean));

  eleventyConfig.addFilter("absUrl", (path) => site.url + path);
  eleventyConfig.addFilter("json", (obj) =>
    JSON.stringify(obj).replace(/</g, "\\u003c"));

  /* ---------- Шорткоды для статей ---------- */

  // {% product "id" %} — карточка товара в стиле этикетки
  eleventyConfig.addShortcode("product", function (id) {
    const products = this.ctx?.products || this.page?.products || {};
    const p = products[id];
    if (!p) throw new Error(`[product] в products.yaml нет товара «${id}» (страница ${this.page?.inputPath})`);
    const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    const rows = (p.facts || [])
      .map((f) => `<div class="label__row"><dt>${esc(f.k)}</dt><dd>${esc(f.v)}</dd></div>`)
      .join("");
    const ad = [p.advertiser && `Реклама. ${esc(p.advertiser)}`, p.erid && `erid: ${esc(p.erid)}`].filter(Boolean).join(" · ");
    return `<aside class="product label">
  <p class="label__title">${esc(p.name)}</p>
  ${p.note ? `<p class="product__note">${esc(p.note)}</p>` : ""}
  ${rows ? `<dl class="label__rows">${rows}</dl>` : ""}
  <a class="btn btn--buy" href="${esc(p.url)}" rel="sponsored nofollow noopener" target="_blank">${esc(p.button || "Смотреть цену")}</a>
  ${ad ? `<p class="product__ad">${ad}</p>` : ""}
</aside>`;
  });

  // {% callout "warn" "Заголовок" %}...текст...{% endcallout %}
  eleventyConfig.addPairedShortcode("callout", (content, kind = "note", title = "") => {
    const heading = title ? `<p class="callout__title">${title}</p>` : "";
    return `<aside class="callout callout--${kind}">${heading}${md.render(content)}</aside>`;
  });

  // Хлебные крошки: одна функция для видимой навигации и для разметки Google
  const crumbsFor = (d) => {
    const home = { title: "Главная", url: "/" };
    const here = { title: d.title, url: d.page.url };
    if (d.sp) {
      const list = d.sp.list;
      const base = [home, { title: list.title, url: `/${list.slug}/` }];
      return d.sp.number > 1 ? [...base, { title: `Страница ${d.sp.number}`, url: d.page.url }] : base;
    }
    if (d.section && d.page.fileSlug) {
      const sec = sections.find((s) => s.slug === d.section);
      const out = [home];
      if (sec) out.push({ title: sec.title, url: `/${sec.slug}/` });
      if (d.cluster && !d.pillar) {
        const pillar = (d.collections?.articles || []).find(
          (a) => a.data.pillar && a.data.section === d.section && a.data.cluster === d.cluster);
        if (pillar) out.push({ title: pillar.data.title, url: pillar.url });
      }
      out.push(here);
      return out;
    }
    return d.page.url === "/" ? [home] : [home, here];
  };

  // {% breadcrumbs %} — видимая навигация + разметка BreadcrumbList
  eleventyConfig.addShortcode("breadcrumbs", function () {
    const crumbs = crumbsFor(this.ctx);
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const items = crumbs
      .map((c, i) => (i === crumbs.length - 1
        ? `<li aria-current="page">${esc(c.title)}</li>`
        : `<li><a href="${c.url}">${esc(c.title)}</a></li>`))
      .join("");
    const ld = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({
        "@type": "ListItem", position: i + 1, name: c.title, item: site.url + c.url })),
    };
    return `<nav class="crumbs" aria-label="Хлебные крошки"><ol>${items}</ol></nav>` +
      `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`;
  });

  // JSON-LD для статьи (структурированные данные для Google/Яндекса)
  eleventyConfig.addShortcode("articleLd", function () {
    const d = this.ctx || {};
    const url = site.url + d.page.url;
    const author = (d.authors || {})[d.author || "redaktsiya"] || {};
    const graph = [
      {
        "@type": "Article",
        headline: d.title,
        description: d.description,
        inLanguage: "ru",
        mainEntityOfPage: url,
        datePublished: d.date ? toDate(d.date).toISOString() : undefined,
        dateModified: toDate(d.updated || d.date || Date.now()).toISOString(),
        author: { "@type": "Organization", name: author.name || site.name },
        publisher: { "@type": "Organization", name: site.name, url: site.url + "/" },
        image: [site.url + (d.image || site.defaultImage)],
      },
    ];
    if (d.faq?.length) {
      graph.push({
        "@type": "FAQPage",
        mainEntity: d.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      });
    }
    return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>`;
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    pathPrefix: process.env.PATH_PREFIX || "/",
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    templateFormats: ["njk", "md", "html"],
  };
}
