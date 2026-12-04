// Мета-данные страниц разделов считаются автоматически.
// Пустой раздел получает noindex: Google не любит пустые страницы.
export default {
  eleventyComputed: {
    title: (d) => d.sp.list.title,
    description: (d) => d.sp.list.description,
    metaTitle: (d) =>
      d.sp.number === 1
        ? `${d.sp.list.title}: статьи и подборки — FitPack`
        : `${d.sp.list.title}, страница ${d.sp.number} — FitPack`,
    noindex: (d) => d.sp.count === 0,
  },
};
