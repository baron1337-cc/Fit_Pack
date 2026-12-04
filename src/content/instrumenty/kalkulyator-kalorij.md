---
title: "Калькулятор калорий: сколько калорий нужно в день"
description: "Рассчитайте суточную норму калорий по формуле Миффлина — Сан-Жеора: для поддержания веса, похудения и набора массы. Заодно оценка нормы белка."
lead: "Введите возраст, рост, вес и уровень активности. Получите норму калорий для поддержания веса, похудения и набора массы."
type: tool
date: 2026-12-02
updated: 2026-12-02
related:
  - skolko-belka-nuzhno-v-den
faq:
  - q: По какой формуле считает калькулятор?
    a: "По формуле Миффлина — Сан-Жеора. Она оценивает базовый обмен веществ, затем результат умножается на коэффициент активности."
  - q: Насколько точен результат?
    a: "Это оценка для здорового взрослого человека. Реальная потребность зависит от состава тела, здоровья и образа жизни, поэтому следите за динамикой веса и корректируйте рацион через 2–3 недели."
---
<form id="calc-form" class="calc">
<div class="calc__grid">
<div><label for="sex">Пол</label><select id="sex" name="sex"><option value="m">Мужской</option><option value="f">Женский</option></select></div>
<div><label for="age">Возраст, лет</label><input id="age" name="age" type="number" min="14" max="90" value="30" required></div>
<div><label for="height">Рост, см</label><input id="height" name="height" type="number" min="120" max="230" value="175" required></div>
<div><label for="weight">Вес, кг</label><input id="weight" name="weight" type="number" min="30" max="250" step="0.1" value="75" required></div>
</div>
<div>
<label for="activity">Уровень активности</label>
<select id="activity" name="activity">
<option value="1.2">Почти не двигаюсь, сидячая работа</option>
<option value="1.375">Лёгкая активность: 1–3 тренировки в неделю</option>
<option value="1.55" selected>Средняя: 3–5 тренировок в неделю</option>
<option value="1.725">Высокая: 6–7 тренировок в неделю</option>
<option value="1.9">Очень высокая: тяжёлый физический труд или два занятия в день</option>
</select>
</div>
<div><button class="btn btn--pine" type="submit">Рассчитать</button></div>
</form>

<section id="calc-result" class="label calc__result" hidden aria-live="polite">
<p class="label__title">Ваша норма</p>
<dl class="label__rows">
<div class="label__row"><dt>Базовый обмен</dt><dd id="r-bmr">—</dd></div>
<div class="label__row"><dt>Поддержание веса</dt><dd id="r-keep">—</dd></div>
<div class="label__row"><dt>Похудение (−15 %)</dt><dd id="r-cut">—</dd></div>
<div class="label__row"><dt>Набор массы (+10 %)</dt><dd id="r-gain">—</dd></div>
<div class="label__row label__row--heavy"><dt>Белок (1,4–2,0 г/кг)</dt><dd id="r-protein">—</dd></div>
</dl>
</section>

<script src="/assets/js/calorie-calc.js" defer></script>

## Как пользоваться результатом

Базовый обмен — сколько энергии организм тратит в покое. Умножая его на коэффициент активности, получаем калории для поддержания веса. Для похудения обычно берут умеренный дефицит, для набора — небольшой профицит.

Ориентир по белку взят из статьи [«Сколько белка нужно в день»](/pitanie/skolko-belka-nuzhno-v-den/).

{% callout "warn", "Важно" %}
Калькулятор даёт оценку для здорового взрослого человека. Он не подходит при беременности, расстройствах пищевого поведения и хронических заболеваниях. В этих случаях рацион нужно согласовать с врачом.
{% endcallout %}
