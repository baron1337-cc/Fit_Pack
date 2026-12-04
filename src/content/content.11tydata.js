// Общие правила для ВСЕХ статей в папке content/.
// Раздел берётся из папки, адрес — из имени файла:
//   src/content/sportpit/kreatin.md  →  /sportpit/kreatin/
// Поэтому имя файла = slug. После публикации его не меняем.

const sectionOf = (d) => d.page.filePathStem.split("/")[2];

export default {
  layout: "layouts/article.njk",
  tags: ["article"],
  type: "guide",
  author: "redaktsiya",
  eleventyComputed: {
    section: (d) => sectionOf(d),
    permalink: (d) => (d.draft ? false : `/${sectionOf(d)}/${d.page.fileSlug}/`),
    eleventyExcludeFromCollections: (d) => !!d.draft,
  },
};
