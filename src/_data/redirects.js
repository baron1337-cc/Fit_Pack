// СТАРЫЕ АДРЕСА → НОВЫЕ.
// Раньше сайт жил на адресах вида /nutrition.html. Чтобы старые ссылки не вели в 404,
// на каждый старый адрес сборка кладёт страничку-переадресацию.
// Когда меняешь slug опубликованной статьи — добавь сюда строку «старый → новый».

export default [
  { from: "/nutrition.html", to: "/pitanie/" },
  { from: "/weight-loss.html", to: "/pohudenie/" },
  { from: "/training.html", to: "/trenirovki/" },
  { from: "/supplements.html", to: "/sportpit/" },
  { from: "/bcaa.html", to: "/sportpit/bcaa-dlya-chego-nuzhny/" },
  { from: "/articles/index.html", to: "/" },
  { from: "/articles/creatine.html", to: "/sportpit/" },
  { from: "/articles/protein.html", to: "/pitanie/skolko-belka-nuzhno-v-den/" },
  { from: "/articles/why-not-losing-weight.html", to: "/pohudenie/" },
  { from: "/articles/nutrition/protein-intake.html", to: "/pitanie/skolko-belka-nuzhno-v-den/" },
  { from: "/articles/how-to-start-strength-training.html", to: "/trenirovki/kak-nachat-silovye-trenirovki/" },
  { from: "/articles/how-to-start-strength-training-fitpack_2.html", to: "/trenirovki/kak-nachat-silovye-trenirovki/" },
];
