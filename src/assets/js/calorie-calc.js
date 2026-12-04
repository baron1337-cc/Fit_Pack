// Калькулятор калорий по формуле Миффлина — Сан-Жеора.
// Всё считается в браузере, данные никуда не уходят.
(function () {
  var form = document.getElementById('calc-form');
  var box = document.getElementById('calc-result');
  if (!form || !box) return;

  function fmt(n) { return Math.round(n).toLocaleString('ru-RU'); }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var sex = form.sex.value;
    var age = parseFloat(form.age.value);
    var height = parseFloat(form.height.value);
    var weight = parseFloat(form.weight.value);
    var act = parseFloat(form.activity.value);
    if (!(age > 0 && height > 0 && weight > 0)) return;

    var bmr = 10 * weight + 6.25 * height - 5 * age + (sex === 'm' ? 5 : -161);
    var tdee = bmr * act;

    document.getElementById('r-bmr').textContent = fmt(bmr) + ' ккал';
    document.getElementById('r-keep').textContent = fmt(tdee) + ' ккал';
    document.getElementById('r-cut').textContent = fmt(tdee * 0.85) + ' ккал';
    document.getElementById('r-gain').textContent = fmt(tdee * 1.10) + ' ккал';
    document.getElementById('r-protein').textContent = fmt(weight * 1.4) + '–' + fmt(weight * 2.0) + ' г';
    box.hidden = false;
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
})();
