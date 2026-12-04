// АРХИТЕКТУРА САЙТА — главный файл.
// Здесь живут разделы (меню сайта) и темы внутри них (кластеры).
// Хочешь добавить раздел или тему — добавь строку ниже, больше нигде ничего менять не надо.
//
// slug      — кусок адреса. После публикации НЕ МЕНЯЕМ (иначе страницы потеряют позиции).
// medical   — true: внизу статей показывается предупреждение «не заменяет консультацию врача».
// clusters  — темы раздела. Для каждой темы пишем одну главную статью (pillar: true)
//             с таким же slug, как у темы, и вокруг неё остальные статьи (cluster: <slug>).

export default [
  {
    slug: "sportpit",
    title: "Спортпит",
    description:
      "Протеин, креатин, аминокислоты, витамины: что действительно работает, как принимать и как выбрать без переплаты.",
    medical: true,
    clusters: [
      { slug: "belok", title: "Протеин" },
      { slug: "kreatin", title: "Креатин" },
      { slug: "aminokisloty", title: "Аминокислоты и BCAA" },
      { slug: "gejnery", title: "Гейнеры" },
      { slug: "predtreniki", title: "Предтренировочные комплексы" },
      { slug: "zhiroszhigateli", title: "Жиросжигатели и L-карнитин" },
      { slug: "vitaminy", title: "Витамины и минералы" },
      { slug: "omega-3", title: "Омега-3" },
      { slug: "kak-vybrat", title: "Как выбрать и не переплатить" },
    ],
  },
  {
    slug: "pohudenie",
    title: "Похудение",
    description:
      "Дефицит калорий, питание, активность и типичные ошибки: как худеть без срывов и мифов.",
    medical: true,
    clusters: [
      { slug: "deficit-kalorij", title: "Дефицит калорий" },
      { slug: "pochemu-ne-hudeyu", title: "Почему не худею" },
      { slug: "pitanie-pri-pohudenii", title: "Питание при похудении" },
      { slug: "kardio-i-aktivnost", title: "Кардио и активность" },
      { slug: "mify", title: "Мифы о похудении" },
    ],
  },
  {
    slug: "massa",
    title: "Набор массы",
    description:
      "Как набрать мышечную массу: профицит калорий, питание, программы и добавки для набора.",
    medical: true,
    clusters: [
      { slug: "kak-nabrat-massu", title: "Как набрать массу" },
      { slug: "pitanie-na-massu", title: "Питание на массу" },
      { slug: "programmy-na-massu", title: "Программы на массу" },
      { slug: "hudym", title: "Для худых" },
    ],
  },
  {
    slug: "trenirovki",
    title: "Тренировки",
    description:
      "Программы, упражнения и техника для новичков и продолжающих: дома и в зале.",
    medical: false,
    clusters: [
      { slug: "dlya-nachinayushchih", title: "Для начинающих" },
      { slug: "doma", title: "Тренировки дома" },
      { slug: "v-zale", title: "Тренировки в зале" },
      { slug: "programmy", title: "Программы тренировок" },
      { slug: "uprazhneniya", title: "Упражнения и техника" },
      { slug: "vosstanovlenie", title: "Восстановление" },
    ],
  },
  {
    slug: "pitanie",
    title: "Питание",
    description:
      "КБЖУ, белки, жиры и углеводы, продукты, рационы и рецепты: питание для тренировок и повседневной жизни.",
    medical: true,
    clusters: [
      { slug: "kbzhu", title: "КБЖУ и калории" },
      { slug: "belki-zhiry-uglevody", title: "Белки, жиры, углеводы" },
      { slug: "produkty", title: "Продукты" },
      { slug: "ratsiony", title: "Рационы и меню" },
      { slug: "retsepty", title: "Рецепты" },
      { slug: "do-i-posle-trenirovki", title: "Питание до и после тренировки" },
    ],
  },
  {
    slug: "inventar",
    title: "Инвентарь",
    description:
      "Гантели, коврики, эспандеры, фитнес-браслеты и экипировка: что нужно новичку и что можно не покупать.",
    medical: false,
    clusters: [
      { slug: "ganteli-i-grify", title: "Гантели и штанги" },
      { slug: "kovriki-i-rezinki", title: "Коврики и резинки" },
      { slug: "trenazhery", title: "Домашние тренажёры" },
      { slug: "gadzhety", title: "Часы и фитнес-браслеты" },
      { slug: "odezhda-i-obuv", title: "Одежда и обувь" },
    ],
  },
  {
    slug: "instrumenty",
    title: "Калькуляторы",
    description:
      "Калькуляторы калорий, белка и воды: посчитайте свои нормы за минуту.",
    medical: true,
    clusters: [],
  },
];
