// Служебные страницы (о сайте, контакты, политики): адрес = имя файла.
export default {
  layout: "layouts/page.njk",
  tags: ["staticPage"],
  eleventyComputed: {
    permalink: (d) => `/${d.page.fileSlug}/`,
  },
};
