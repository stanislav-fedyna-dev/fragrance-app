/**
 * Seed data: 500+ fragrances across 25+ brands.
 * Story 2.1, AC #4.
 */

export interface SeedFragrance {
  name: string;
  brand: string;
  concentration: "edt" | "edp" | "parfum" | "cologne" | "eau_fraiche";
  gender: "masculine" | "feminine" | "unisex";
  year?: number;
  perfumer?: string;
  description?: string;
  notes: { type: "top" | "heart" | "base"; name: string }[];
}

// ── Helper to build notes arrays quickly ──────────────
function n(
  top: string[],
  heart: string[],
  base: string[],
): SeedFragrance["notes"] {
  return [
    ...top.map((name) => ({ type: "top" as const, name })),
    ...heart.map((name) => ({ type: "heart" as const, name })),
    ...base.map((name) => ({ type: "base" as const, name })),
  ];
}

// ════════════════════════════════════════════════════════
// DIOR (~25)
// ════════════════════════════════════════════════════════
const dior: SeedFragrance[] = [
  { name: "Sauvage", brand: "Dior", concentration: "edt", gender: "masculine", year: 2015, perfumer: "François Demachy", description: "Свіжий, пряний аромат із нотами перцю та амброксану", notes: n(["Калабрійський бергамот", "Перець"], ["Герань", "Лаванда", "Сичуанський перець", "Ветивер", "Еленол"], ["Амброксан", "Кедр", "Лабданум"]) },
  { name: "Sauvage", brand: "Dior", concentration: "edp", gender: "masculine", year: 2018, perfumer: "François Demachy", description: "Більш насичена версія з ваніллю та спеціями", notes: n(["Бергамот", "Мандарин", "Перець"], ["Лаванда", "Мускатний горіх", "Зірчастий аніс"], ["Амброксан", "Ваніль", "Кедр"]) },
  { name: "Sauvage", brand: "Dior", concentration: "parfum", gender: "masculine", year: 2019, perfumer: "François Demachy", description: "Найконцентрованіша версія Sauvage", notes: n(["Бергамот"], ["Лаванда", "Мускатний горіх", "Кардамон"], ["Сандал", "Ваніль", "Амброксан"]) },
  { name: "Homme Intense", brand: "Dior", concentration: "edp", gender: "masculine", year: 2011, perfumer: "François Demachy", description: "Витончений деревно-квітковий аромат", notes: n(["Лаванда", "Ірис", "Амбра"], ["Ветивер", "Кедр", "Пачулі"], ["Ваніль", "Олібанум", "Бобтонка"]) },
  { name: "Fahrenheit", brand: "Dior", concentration: "edt", gender: "masculine", year: 1988, perfumer: "Jean-Louis Sieuzac", description: "Революційний бензиново-фіалковий аромат", notes: n(["Лаванда", "Мандарин", "Глід"], ["Фіалка", "Мускатний горіх", "Кедр"], ["Шкіра", "Ветивер", "Мускус"]) },
  { name: "Homme", brand: "Dior", concentration: "edt", gender: "masculine", year: 2005, perfumer: "Olivier Polge", description: "Сучасний елегантний аромат для чоловіків", notes: n(["Лаванда", "Шавлія", "Бергамот"], ["Ірис", "Амбра", "Какао"], ["Ветивер", "Пачулі", "Шкіра"]) },
  { name: "Homme Sport", brand: "Dior", concentration: "edt", gender: "masculine", year: 2008, perfumer: "François Demachy", description: "Свіжий спортивний аромат", notes: n(["Імбир", "Бергамот"], ["Розмарин", "Кедр"], ["Ветивер", "Мускус"]) },
  { name: "Joy", brand: "Dior", concentration: "edp", gender: "feminine", year: 2018, perfumer: "François Demachy", description: "Радісний квітковий аромат", notes: n(["Бергамот", "Мандарин"], ["Троянда", "Жасмин", "Піон"], ["Сандал", "Мускус", "Кашмеран"]) },
  { name: "Miss Dior", brand: "Dior", concentration: "edp", gender: "feminine", year: 2017, perfumer: "François Demachy", description: "Класичний жіночий квітковий аромат", notes: n(["Кров'яний апельсин", "Мандарин"], ["Троянда", "Піон", "Конвалія"], ["Мускус", "Пачулі", "Розове дерево"]) },
  { name: "Miss Dior Blooming Bouquet", brand: "Dior", concentration: "edt", gender: "feminine", year: 2014, perfumer: "François Demachy", description: "Легкий квітковий аромат", notes: n(["Півонія", "Мандарин"], ["Троянда", "Жасмин"], ["Білий мускус", "Абрикос"]) },
  { name: "J'adore", brand: "Dior", concentration: "edp", gender: "feminine", year: 1999, perfumer: "Calice Becker", description: "Легендарний квітковий аромат", notes: n(["Бергамот", "Груша", "Диня"], ["Жасмин", "Троянда", "Фрезія"], ["Мускус", "Ваніль", "Ківі"]) },
  { name: "J'adore", brand: "Dior", concentration: "parfum", gender: "feminine", year: 2012, perfumer: "François Demachy", description: "Концентрована версія J'adore", notes: n(["Бергамот", "Магнолія"], ["Жасмин", "Троянда", "Тубероза"], ["Сандал", "Мускус"]) },
  { name: "Poison", brand: "Dior", concentration: "edt", gender: "feminine", year: 1985, perfumer: "Edouard Fléchier", description: "Інтенсивний вечірній аромат", notes: n(["Коріандр", "Слива", "Дикі ягоди"], ["Тубероза", "Гвоздика", "Корениця"], ["Сандал", "Опопанакс", "Амбра"]) },
  { name: "Hypnotic Poison", brand: "Dior", concentration: "edt", gender: "feminine", year: 1998, perfumer: "Annick Ménardo", description: "Містичний ваніль-мигдальний аромат", notes: n(["Кокос", "Слива", "Абрикос"], ["Тубероза", "Жасмин", "Конвалія"], ["Ваніль", "Мускус", "Сандал"]) },
  { name: "Addict", brand: "Dior", concentration: "edp", gender: "feminine", year: 2014, perfumer: "François Demachy", description: "Чуттєвий нічний аромат", notes: n(["Мандарин", "Кумкват"], ["Жасмин", "Троянда Дамаск"], ["Ваніль", "Сандал", "Бобтонка"]) },
  { name: "Eau Sauvage", brand: "Dior", concentration: "edt", gender: "masculine", year: 1966, perfumer: "Edmond Roudnitska", description: "Класичний цитрусовий шедевр", notes: n(["Лимон", "Бергамот", "Розмарин"], ["Жасмин", "Коріандр", "Базилік"], ["Ветивер", "Дубовий мох", "Мускус"]) },
  { name: "Eau Sauvage", brand: "Dior", concentration: "parfum", gender: "masculine", year: 2017, perfumer: "François Demachy", description: "Парфумна версія класики", notes: n(["Бергамот", "Мирт"], ["Герань", "Ялівець"], ["Ветивер", "Амброксан", "Сандал"]) },
  { name: "Homme Cologne", brand: "Dior", concentration: "cologne", gender: "masculine", year: 2013, perfumer: "François Demachy", description: "Свіжий цитрусовий одеколон", notes: n(["Бергамот", "Грейпфрут"], ["Нероли", "М'ята"], ["Мускус", "Ветивер"]) },
  { name: "Sauvage Elixir", brand: "Dior", concentration: "parfum", gender: "masculine", year: 2021, perfumer: "François Demachy", description: "Ультра-концентрований Sauvage", notes: n(["Грейпфрут", "Кориця"], ["Лаванда", "Мускатний горіх"], ["Сандал", "Амбра", "Пачулі"]) },
  { name: "Privée", brand: "Dior", concentration: "edp", gender: "masculine", year: 2018, perfumer: "François Demachy", description: "Вечірній деревний аромат", notes: n(["Апельсин", "Бергамот"], ["Какао", "Ірис"], ["Сандал", "Бобтонка", "Ваніль"]) },
  { name: "Gris Dior", brand: "Dior", concentration: "edp", gender: "unisex", year: 2018, perfumer: "François Demachy", description: "Елегантний шипровий аромат", notes: n(["Бергамот", "Рожевий перець"], ["Роза", "Мускус"], ["Пачулі", "Кедр", "Мох"]) },
  { name: "Oud Ispahan", brand: "Dior", concentration: "edp", gender: "unisex", year: 2012, perfumer: "François Demachy", description: "Розкішний східний аромат з удом", notes: n(["Шафран", "Рожевий перець"], ["Роза Дамаск", "Пелюстки троянди"], ["Уд", "Пачулі", "Сандал"]) },
  { name: "Ambre Nuit", brand: "Dior", concentration: "edp", gender: "unisex", year: 2009, perfumer: "François Demachy", description: "Теплий амбровий вечірній аромат", notes: n(["Бергамот", "Грейпфрут"], ["Троянда", "Рожевий перець"], ["Амбра", "Гваяк", "Мускус"]) },
  { name: "Bois d'Argent", brand: "Dior", concentration: "edp", gender: "unisex", year: 2004, perfumer: "Annick Ménardo", description: "Шовковистий деревний аромат", notes: n(["Ірис", "Мед"], ["Ладан", "Кедр"], ["Мускус", "Кашмеран"]) },
  { name: "Leather Oud", brand: "Dior", concentration: "edp", gender: "unisex", year: 2010, perfumer: "François Demachy", description: "Інтенсивний шкіряно-удовий аромат", notes: n(["Кардамон", "Кумін"], ["Уд", "Шкіра", "Береза"], ["Сандал", "Кедр", "Мускус"]) },
];

// ════════════════════════════════════════════════════════
// CHANEL (~25)
// ════════════════════════════════════════════════════════
const chanel: SeedFragrance[] = [
  { name: "Bleu de Chanel", brand: "Chanel", concentration: "edt", gender: "masculine", year: 2010, perfumer: "Jacques Polge", description: "Деревно-ароматичний аромат свободи", notes: n(["Лимон", "М'ята", "Рожевий перець", "Грейпфрут"], ["Імбир", "Мускатний горіх", "Жасмин", "Ізо Е Супер"], ["Ладан", "Кедр", "Сандал", "Пачулі", "Ветивер"]) },
  { name: "Bleu de Chanel", brand: "Chanel", concentration: "edp", gender: "masculine", year: 2014, perfumer: "Jacques Polge", description: "Більш насичена деревна версія", notes: n(["Лимон", "Бергамот", "М'ята"], ["Мелон", "Жасмин", "Кедр"], ["Сандал", "Ладан", "Тонка"]) },
  { name: "Bleu de Chanel", brand: "Chanel", concentration: "parfum", gender: "masculine", year: 2018, perfumer: "Olivier Polge", description: "Найглибша версія Bleu de Chanel", notes: n(["Цитрусові", "М'ята"], ["Кедр", "Мускатний горіх"], ["Сандал", "Ваніль"]) },
  { name: "Allure Homme Sport", brand: "Chanel", concentration: "edt", gender: "masculine", year: 2004, perfumer: "Jacques Polge", description: "Динамічний свіжий спортивний аромат", notes: n(["Мандарин", "Морські ноти"], ["Неролі", "Перець", "Альдегіди"], ["Кедр", "Мускус", "Тонка"]) },
  { name: "Allure Homme Sport Eau Extrême", brand: "Chanel", concentration: "edp", gender: "masculine", year: 2012, perfumer: "Jacques Polge", description: "Інтенсивна версія спортивного аромату", notes: n(["М'ята", "Мандарин"], ["Перець", "Кедр"], ["Мускус", "Сандал", "Тонка"]) },
  { name: "Allure Homme Edition Blanche", brand: "Chanel", concentration: "edp", gender: "masculine", year: 2008, perfumer: "Jacques Polge", description: "Вишуканий лимонний аромат", notes: n(["Лимон", "Мандарин", "Бергамот"], ["Кедр", "Ветивер", "Перець"], ["Ваніль", "Сандал", "Тонка"]) },
  { name: "Allure Homme", brand: "Chanel", concentration: "edt", gender: "masculine", year: 1999, perfumer: "Jacques Polge", description: "Класичний елегантний аромат", notes: n(["Мандарин", "Персик", "Бергамот"], ["Перець", "Кедр", "Жасмин"], ["Ваніль", "Тонка", "Сандал"]) },
  { name: "Chance", brand: "Chanel", concentration: "edt", gender: "feminine", year: 2002, perfumer: "Jacques Polge", description: "Грайливий квітково-пряний аромат", notes: n(["Ананас", "Гіацинт"], ["Жасмин", "Ірис"], ["Пачулі", "Ветивер", "Мускус"]) },
  { name: "Chance Eau Tendre", brand: "Chanel", concentration: "edp", gender: "feminine", year: 2019, perfumer: "Olivier Polge", description: "Ніжний фруктовий аромат", notes: n(["Грейпфрут", "Айва"], ["Жасмин", "Гіацинт", "Троянда"], ["Мускус", "Ірис", "Кедр"]) },
  { name: "Chance Eau Fraîche", brand: "Chanel", concentration: "edt", gender: "feminine", year: 2007, perfumer: "Jacques Polge", description: "Освіжаючий легкий аромат", notes: n(["Цитрон", "Апельсин"], ["Жасмин", "Тік"], ["Ветивер", "Амбра", "Мускус"]) },
  { name: "Coco Mademoiselle", brand: "Chanel", concentration: "edp", gender: "feminine", year: 2001, perfumer: "Jacques Polge", description: "Сучасний елегантний жіночий аромат", notes: n(["Апельсин", "Мандарин", "Бергамот"], ["Троянда", "Жасмин", "Літчі"], ["Пачулі", "Ветивер", "Ваніль", "Мускус"]) },
  { name: "Coco Mademoiselle Intense", brand: "Chanel", concentration: "edp", gender: "feminine", year: 2018, perfumer: "Olivier Polge", description: "Більш чуттєва версія", notes: n(["Бергамот", "Грейпфрут"], ["Жасмин", "Троянда", "Ірис"], ["Тонка", "Пачулі", "Ваніль"]) },
  { name: "No 5", brand: "Chanel", concentration: "edp", gender: "feminine", year: 1921, perfumer: "Ernest Beaux", description: "Легендарний альдегідний аромат", notes: n(["Альдегіди", "Нероли", "Іланг-іланг"], ["Троянда", "Жасмин", "Конвалія"], ["Ветивер", "Сандал", "Ваніль"]) },
  { name: "No 5 L'Eau", brand: "Chanel", concentration: "edt", gender: "feminine", year: 2016, perfumer: "Olivier Polge", description: "Сучасна інтерпретація N°5", notes: n(["Лимон", "Мандарин", "Апельсин"], ["Троянда", "Жасмин", "Іланг-іланг"], ["Мускус", "Кедр"]) },
  { name: "Gabrielle", brand: "Chanel", concentration: "edp", gender: "feminine", year: 2017, perfumer: "Olivier Polge", description: "Сяючий квітковий аромат", notes: n(["Мандарин", "Грейпфрут", "Чорна смородина"], ["Жасмин", "Іланг-іланг", "Тубероза", "Апельсинова квітка"], ["Сандал", "Мускус", "Кашмеран"]) },
  { name: "Gabrielle Essence", brand: "Chanel", concentration: "edp", gender: "feminine", year: 2019, perfumer: "Olivier Polge", description: "Інтенсивна версія Gabrielle", notes: n(["Грейпфрут", "Мандарин"], ["Жасмин", "Тубероза"], ["Сандал", "Мускус", "Ваніль"]) },
  { name: "Pour Monsieur", brand: "Chanel", concentration: "edt", gender: "masculine", year: 1955, perfumer: "Henri Robert", description: "Класичний цитрусово-шипровий аромат", notes: n(["Лимон", "Нероли", "Кардамон"], ["Жасмин", "Рожеве дерево"], ["Ветивер", "Дубовий мох", "Сандал"]) },
  { name: "Égoïste", brand: "Chanel", concentration: "edt", gender: "masculine", year: 1990, perfumer: "Jacques Polge", description: "Теплий сандалово-пряний аромат", notes: n(["Коріандр", "Рожевий перець", "Бергамот"], ["Троянда", "Мускатний горіх", "Кориця"], ["Сандал", "Ваніль", "Амбра"]) },
  { name: "Platinum Égoïste", brand: "Chanel", concentration: "edt", gender: "masculine", year: 1993, perfumer: "Jacques Polge", description: "Свіжий деревний аромат", notes: n(["Лаванда", "Розмарин", "Петитгрейн"], ["Шавлія", "Жасмин", "Герань"], ["Ветивер", "Кедр", "Дубовий мох"]) },
  { name: "Antaeus", brand: "Chanel", concentration: "edt", gender: "masculine", year: 1981, perfumer: "Jacques Polge", description: "Сміливий шипрово-шкіряний аромат", notes: n(["Шавлія", "Мирт", "Бергамот"], ["Коріандр", "Пачулі", "Рожеве дерево"], ["Шкіра", "Лабданум", "Кастореум"]) },
  { name: "Cristalle", brand: "Chanel", concentration: "edp", gender: "feminine", year: 1993, perfumer: "Jacques Polge", description: "Зелений квітково-шипровий аромат", notes: n(["Лимон", "Бергамот", "Персик"], ["Жасмин", "Гіацинт", "Конвалія"], ["Ветивер", "Дубовий мох", "Сандал"]) },
  { name: "Les Exclusifs de Chanel Sycomore", brand: "Chanel", concentration: "edp", gender: "unisex", year: 2008, perfumer: "Jacques Polge", description: "Димний ветиверний шедевр", notes: n(["Рожевий перець", "Альдегіди"], ["Ветивер", "Кипарис"], ["Сандал", "Мускус", "Ладан"]) },
  { name: "Les Exclusifs de Chanel Coromandel", brand: "Chanel", concentration: "edp", gender: "unisex", year: 2007, perfumer: "Jacques Polge", description: "Теплий пачулі-шоколадний аромат", notes: n(["Бергамот", "Апельсин"], ["Жасмин", "Олібанум"], ["Пачулі", "Какао", "Бензоїн"]) },
  { name: "Les Exclusifs de Chanel 1957", brand: "Chanel", concentration: "edp", gender: "unisex", year: 2019, perfumer: "Olivier Polge", description: "М'який мускусно-деревний аромат", notes: n(["Бергамот", "Нероли"], ["Мускус білий", "Кедр"], ["Мед", "Ваніль"]) },
  { name: "Paris-Édimbourg", brand: "Chanel", concentration: "edt", gender: "unisex", year: 2022, perfumer: "Olivier Polge", description: "Димно-деревний аромат", notes: n(["Бергамот", "Мандарин"], ["Ялівець", "Кедр"], ["Ветивер", "Бензоїн"]) },
];

// ════════════════════════════════════════════════════════
// TOM FORD (~30)
// ════════════════════════════════════════════════════════
const tomFord: SeedFragrance[] = [
  { name: "Lost Cherry", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2018, perfumer: "Louise Turner", description: "Вишнево-мигдальний гурманський аромат", notes: n(["Вишня", "Гіркий мигдаль"], ["Вишневий лікер", "Туреччина Троянда", "Жасмин Самбак"], ["Перу Бальзам", "Сандал", "Ваніль", "Бензоїн"]) },
  { name: "Tobacco Vanille", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2007, perfumer: "Olivier Gillotin", description: "Розкішний тютюново-ванільний аромат", notes: n(["Тютюн", "Спеції"], ["Ваніль", "Какао", "Тонка"], ["Сухофрукти", "Дерево"]) },
  { name: "Oud Wood", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2007, perfumer: "Richard Herpin", description: "Елегантний удовий аромат", notes: n(["Уд", "Рожеве дерево", "Кардамон"], ["Сандал", "Ветивер", "Тонка"], ["Амбра", "Мускус"]) },
  { name: "Tuscan Leather", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2007, perfumer: "Rodrigo Flores-Roux", description: "Інтенсивний шкіряний аромат", notes: n(["Малина", "Шафран", "Чебрець"], ["Жасмин", "Олібанум"], ["Шкіра", "Дерево", "Амбра"]) },
  { name: "Noir de Noir", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2007, perfumer: "Givaudan", description: "Темний рожево-трюфельний аромат", notes: n(["Шафран", "Чорна троянда"], ["Чорний трюфель", "Ваніль"], ["Пачулі", "Уд", "Дерево"]) },
  { name: "Black Orchid", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2006, perfumer: "David Apel", description: "Загадковий східний аромат", notes: n(["Чорний трюфель", "Іланг-іланг", "Бергамот"], ["Орхідея", "Лотос", "Спеції"], ["Пачулі", "Ваніль", "Ладан", "Шоколад"]) },
  { name: "Neroli Portofino", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2011, perfumer: "Rodrigo Flores-Roux", description: "Свіжий цитрусово-квітковий аромат", notes: n(["Бергамот", "Мандарин", "Лимон"], ["Нероли", "Апельсинова квітка", "Жасмин"], ["Амбра", "Мускус", "Ангеліка"]) },
  { name: "Ombre Leather", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2018, perfumer: "Sonia Constant", description: "Сучасний шкіряний аромат", notes: n(["Кардамон", "Фіалка"], ["Шкіра", "Жасмин Самбак"], ["Пачулі", "Мох", "Амбра"]) },
  { name: "Bitter Peach", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2020, perfumer: "Louise Turner", description: "Персиково-гурманський аромат", notes: n(["Персик", "Кров'яний апельсин"], ["Давамеск", "Ром", "Когнак"], ["Пачулі", "Кашмеран", "Сандал", "Бензоїн"]) },
  { name: "Fucking Fabulous", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2017, perfumer: "Alberto Morillas", description: "Шкіряно-мигдальний аромат", notes: n(["Мигдаль", "Лаванда"], ["Шкіра", "Кашмеран"], ["Тонка", "Олібанум", "Фіалка"]) },
  { name: "Soleil Blanc", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2016, perfumer: "Yann Vasnier", description: "Кремовий кокосово-квітковий аромат", notes: n(["Кардамон", "Бергамот"], ["Тубероза", "Іланг-іланг", "Жасмин"], ["Кокос", "Амбра", "Тонка"]) },
  { name: "Oud Fleur", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2013, perfumer: "Givaudan", description: "Квітково-удовий аромат", notes: n(["Рожевий перець", "Кардамон"], ["Роза", "Уд"], ["Сандал", "Ветивер", "Мускус"]) },
  { name: "Costa Azzurra", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2021, perfumer: "Rodrigo Flores-Roux", description: "Середземноморський деревний аромат", notes: n(["Цитрусові", "Кипарис"], ["Ялівець", "Олібанум"], ["Амбра", "Дрифтвуд"]) },
  { name: "Rose Prick", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2020, perfumer: "Givaudan", description: "Шипуча рожева композиція", notes: n(["Рожевий перець", "Болгарська троянда"], ["Роза Май", "Тубероза"], ["Пачулі", "Тонка", "Мускус"]) },
  { name: "Vanille Fatale", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2017, perfumer: "Olivier Gillotin", description: "Темна ваніль зі спеціями", notes: n(["Шафран", "Рожевий перець"], ["Мигдаль", "Кориця"], ["Ваніль", "Мирра", "Сухофрукти"]) },
  { name: "Café Rose", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2012, perfumer: "Givaudan", description: "Кавово-рожевий аромат", notes: n(["Рожевий перець", "Шафран", "Інжир"], ["Троянда", "Кава", "Тубероза"], ["Пачулі", "Амбра", "Кашмеран"]) },
  { name: "Tobacco Oud", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2013, perfumer: "Olivier Gillotin", description: "Тютюново-удовий аромат", notes: n(["Віскі", "Кардамон"], ["Тютюн", "Коріандр", "Кумін"], ["Уд", "Пачулі", "Сандал"]) },
  { name: "Santal Blush", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2011, perfumer: "Yann Vasnier", description: "М'який сандаловий аромат", notes: n(["Кардамон", "Кориця", "Морква"], ["Куркума", "Іланг-іланг", "Жасмин"], ["Сандал", "Мускус"]) },
  { name: "White Suede", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2009, perfumer: "Rodrigo Flores-Roux", description: "Елегантний замшевий аромат", notes: n(["Чебрець", "Троянда"], ["Замша", "Конвалія", "Ірис"], ["Мускус", "Амбра"]) },
  { name: "Jasmin Rouge", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2011, perfumer: "Rodrigo Flores-Roux", description: "Пряний жасминовий аромат", notes: n(["Мандарин", "Кардамон", "Імбир"], ["Жасмин Самбак", "Кориця", "Гвоздика"], ["Кашмеран", "Шкіра", "Мускус"]) },
  { name: "Métallique", brand: "Tom Ford", concentration: "edp", gender: "feminine", year: 2019, perfumer: "Louise Turner", description: "Металево-квітковий аромат", notes: n(["Гіркий апельсин", "Мандарин"], ["Тубероза", "Жасмин", "Гелітроп"], ["Ваніль", "Пачулі", "Сандал"]) },
  { name: "Noir Extreme", brand: "Tom Ford", concentration: "edp", gender: "masculine", year: 2015, perfumer: "Olivier Gillotin", description: "Теплий пряно-деревний аромат", notes: n(["Мандарин", "Кардамон", "Шафран"], ["Троянда", "Жасмин", "Мускатний горіх"], ["Ваніль", "Амбра", "Сандал"]) },
  { name: "Noir", brand: "Tom Ford", concentration: "edp", gender: "masculine", year: 2012, perfumer: "Olivier Gillotin", description: "Загадковий східний аромат", notes: n(["Бергамот", "Фіалка", "Рожевий перець"], ["Мускатний горіх", "Кардамон", "Ірис"], ["Ветивер", "Ваніль", "Амбра"]) },
  { name: "Grey Vetiver", brand: "Tom Ford", concentration: "edp", gender: "masculine", year: 2009, perfumer: "Rodrigo Flores-Roux", description: "Елегантний ветиверний аромат", notes: n(["Грейпфрут", "Апельсинова квітка"], ["Мускатний горіх", "Шавлія", "Орріс"], ["Ветивер", "Дубовий мох", "Амбра"]) },
  { name: "Beau de Jour", brand: "Tom Ford", concentration: "edp", gender: "masculine", year: 2019, perfumer: "Yann Vasnier", description: "Класичний фужерний аромат", notes: n(["М'ята", "Чорна смородина", "Базилік"], ["Лаванда", "Герань", "Розмарин"], ["Пачулі", "Амбра", "Дубовий мох"]) },
  { name: "Ebene Fume", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2021, perfumer: "Givaudan", description: "Димний удово-деревний аромат", notes: n(["Пачулі"], ["Уд", "Кипарис"], ["Кашемір", "Амбра", "Кедр"]) },
  { name: "Cherry Smoke", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2023, perfumer: "Louise Turner", description: "Димно-вишневий аромат", notes: n(["Вишня", "Мигдаль"], ["Димні ноти", "Опіум"], ["Деревні ноти", "Ваніль"]) },
  { name: "Eau de Soleil Blanc", brand: "Tom Ford", concentration: "edt", gender: "unisex", year: 2017, perfumer: "Yann Vasnier", description: "Легка версія Soleil Blanc", notes: n(["Бергамот", "Грейпфрут"], ["Тубероза", "Жасмин"], ["Кокос", "Амбра"]) },
  { name: "Oud Minerale", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2017, perfumer: "Marie Salamagne", description: "Морський удовий аромат", notes: n(["Морські ноти", "Бергамот"], ["Уд", "Сіль"], ["Амбра", "Кедр"]) },
  { name: "Italian Cypress", brand: "Tom Ford", concentration: "edp", gender: "unisex", year: 2007, perfumer: "Yann Vasnier", description: "Свіжий кипарисовий аромат", notes: n(["Лимон", "Мандарин", "Апельсин"], ["Кипарис", "Олібанум"], ["Лабданум", "Амбра"]) },
];

// ════════════════════════════════════════════════════════
// CREED (~20)
// ════════════════════════════════════════════════════════
const creed: SeedFragrance[] = [
  { name: "Aventus", brand: "Creed", concentration: "edp", gender: "masculine", year: 2010, perfumer: "Olivier Creed", description: "Культовий фруктово-димний аромат успіху", notes: n(["Ананас", "Чорна смородина", "Яблуко", "Бергамот"], ["Береза", "Жасмин", "Пачулі", "Рожевий перець"], ["Мускус", "Дубовий мох", "Амбра", "Ваніль"]) },
  { name: "Green Irish Tweed", brand: "Creed", concentration: "edp", gender: "masculine", year: 1985, perfumer: "Olivier Creed", description: "Свіжий зелений класичний аромат", notes: n(["Лимон", "Вербена", "Фіалкове листя"], ["Ірис", "Конвалія"], ["Сандал", "Амбра", "Мускус"]) },
  { name: "Silver Mountain Water", brand: "Creed", concentration: "edp", gender: "masculine", year: 1995, perfumer: "Olivier Creed", description: "Свіжий мінеральний аромат", notes: n(["Бергамот", "Мандарин", "Чорна смородина"], ["Зелений чай", "Нероли", "Берілій"], ["Мускус", "Гальбанум", "Сандал"]) },
  { name: "Viking", brand: "Creed", concentration: "edp", gender: "masculine", year: 2017, perfumer: "Olivier Creed", description: "Сильний пряний аромат", notes: n(["Бергамот", "Лимон", "Рожевий перець", "М'ята"], ["Лаванда", "Троянда", "Герань"], ["Пачулі", "Сандал", "Ваніль"]) },
  { name: "Himalaya", brand: "Creed", concentration: "edp", gender: "masculine", year: 2002, perfumer: "Olivier Creed", description: "Свіжий цитрусово-деревний аромат", notes: n(["Грейпфрут", "Лимон", "Бергамот"], ["Кедр", "Сандал", "Мускатний горіх"], ["Амбра", "Мускус"]) },
  { name: "Royal Oud", brand: "Creed", concentration: "edp", gender: "unisex", year: 2011, perfumer: "Olivier Creed", description: "Благородний удово-деревний аромат", notes: n(["Лимон", "Бергамот", "Рожевий перець"], ["Уд", "Кедр", "Гваяк"], ["Сандал", "Мускус", "Тонка"]) },
  { name: "Millesime Imperial", brand: "Creed", concentration: "edp", gender: "unisex", year: 1995, perfumer: "Olivier Creed", description: "Морський фруктовий аромат", notes: n(["Бергамот", "Лимон", "Морські ноти"], ["Ірис", "Жасмин"], ["Мускус", "Амбра"]) },
  { name: "Original Santal", brand: "Creed", concentration: "edp", gender: "unisex", year: 2005, perfumer: "Olivier Creed", description: "Теплий сандаловий аромат", notes: n(["Бергамот", "Лаванда", "Ялівець"], ["Жасмин", "Кориця"], ["Сандал", "Ваніль", "Амбра"]) },
  { name: "Aventus for Her", brand: "Creed", concentration: "edp", gender: "feminine", year: 2016, perfumer: "Olivier Creed", description: "Жіноча версія Aventus", notes: n(["Яблуко", "Бергамот", "Лимон", "Персик"], ["Троянда", "Конвалія", "Жасмин"], ["Мускус", "Амбра", "Стиракс", "Сандал"]) },
  { name: "Love in White", brand: "Creed", concentration: "edp", gender: "feminine", year: 2005, perfumer: "Olivier Creed", description: "Елегантний білий квітковий аромат", notes: n(["Апельсин", "Магнолія", "Нарцис"], ["Ірис", "Конвалія", "Рис"], ["Сандал", "Амбра", "Кедр"]) },
  { name: "Spring Flower", brand: "Creed", concentration: "edp", gender: "feminine", year: 2006, perfumer: "Olivier Creed", description: "Свіжий весняний квітковий аромат", notes: n(["Яблуко", "Персик", "Диня"], ["Жасмин", "Троянда", "Конвалія"], ["Мускус", "Амбра"]) },
  { name: "Original Vetiver", brand: "Creed", concentration: "edp", gender: "masculine", year: 2004, perfumer: "Olivier Creed", description: "Класичний ветиверний аромат", notes: n(["Бергамот", "Мандарин", "Нероли"], ["Ірис", "Ветивер"], ["Амбра", "Мускус"]) },
  { name: "Royal Mayfair", brand: "Creed", concentration: "edp", gender: "masculine", year: 2015, perfumer: "Erwin Creed", description: "Аристократичний зелений аромат", notes: n(["Лаймовий цвіт", "Рожевий перець"], ["Ялівець", "Роза"], ["Кедр", "Мускус"]) },
  { name: "Bois du Portugal", brand: "Creed", concentration: "edp", gender: "masculine", year: 1987, perfumer: "Olivier Creed", description: "Класичний деревний аромат", notes: n(["Лаванда", "Бергамот", "Цитрусові"], ["Сандал", "Кедр", "Герань"], ["Ветивер", "Амбра", "Тонка"]) },
  { name: "Erolfa", brand: "Creed", concentration: "edp", gender: "masculine", year: 1992, perfumer: "Olivier Creed", description: "Морський свіжий аромат", notes: n(["Бергамот", "Лимон", "Морські ноти"], ["М'ята", "Мускатний горіх"], ["Кедр", "Мускус", "Амбра"]) },
  { name: "Royal Water", brand: "Creed", concentration: "edp", gender: "unisex", year: 1997, perfumer: "Olivier Creed", description: "Освіжаючий м'ятний аромат", notes: n(["М'ята", "Ананас", "Бергамот", "Вербена"], ["Ялівець", "Чорна смородина", "Базилік"], ["Мускус", "Амбра"]) },
  { name: "Sublime Vanille", brand: "Creed", concentration: "edp", gender: "unisex", year: 2009, perfumer: "Olivier Creed", description: "Розкішний ванільний аромат", notes: n(["Бергамот", "Мандарин"], ["Ваніль", "Тонка"], ["Мускус", "Сандал"]) },
  { name: "Virgin Island Water", brand: "Creed", concentration: "edp", gender: "unisex", year: 2007, perfumer: "Olivier Creed", description: "Тропічний кокосово-лаймовий аромат", notes: n(["Лайм", "Мандарин", "Бергамот"], ["Кокос", "Жасмин", "Імбир"], ["Мускус", "Ром", "Тік"]) },
  { name: "Spice and Wood", brand: "Creed", concentration: "edp", gender: "unisex", year: 2010, perfumer: "Olivier Creed", description: "Пряно-деревний аромат", notes: n(["Бергамот", "Рожевий перець"], ["Кориця", "Олібанум"], ["Кедр", "Ветивер"]) },
  { name: "Carmina", brand: "Creed", concentration: "edp", gender: "feminine", year: 2023, perfumer: "Erwin Creed", description: "Розкішний квітково-мускусний аромат", notes: n(["Бергамот", "Помело", "Чорна смородина"], ["Жасмин", "Троянда", "Ірис"], ["Мускус", "Амбра", "Сандал"]) },
];

// ════════════════════════════════════════════════════════
// PARFUMS DE MARLY (~20)
// ════════════════════════════════════════════════════════
const pdm: SeedFragrance[] = [
  { name: "Layton", brand: "Parfums de Marly", concentration: "edp", gender: "masculine", year: 2016, perfumer: "Hamid Merati-Kashani", description: "Елегантний яблучно-ванільний аромат", notes: n(["Яблуко", "Мандарин", "Бергамот"], ["Жасмин", "Фіалка", "Лаванда", "Герань"], ["Ваніль", "Сандал", "Кашмеран", "Гваяк", "Кардамон"]) },
  { name: "Herod", brand: "Parfums de Marly", concentration: "edp", gender: "masculine", year: 2012, perfumer: "Quentin Bisch", description: "Тютюново-ванільний аромат", notes: n(["Кориця", "Ізо Е Супер", "Перець"], ["Тютюн", "Олібанум", "Османтус"], ["Ваніль", "Кедр", "Мускус", "Ветивер"]) },
  { name: "Pegasus", brand: "Parfums de Marly", concentration: "edp", gender: "masculine", year: 2011, perfumer: "Quentin Bisch", description: "Мигдально-ванільний аромат", notes: n(["Гіркий мигдаль", "Бергамот"], ["Жасмин", "Лаванда", "Герань"], ["Ваніль", "Сандал", "Амбра"]) },
  { name: "Sedley", brand: "Parfums de Marly", concentration: "edp", gender: "masculine", year: 2019, perfumer: "Quentin Bisch", description: "Свіжий цитрусово-м'ятний аромат", notes: n(["Бергамот", "Лаванда", "М'ята"], ["Герань", "Мускатна шавлія"], ["Сандал", "Мускус", "Кедр"]) },
  { name: "Carlisle", brand: "Parfums de Marly", concentration: "edp", gender: "unisex", year: 2015, perfumer: "Quentin Bisch", description: "Розкішний пряний аромат", notes: n(["Зелене яблуко", "Бергамот"], ["Троянда", "Мускатний горіх", "Пачулі"], ["Ваніль", "Уд", "Мускус"]) },
  { name: "Percival", brand: "Parfums de Marly", concentration: "edp", gender: "masculine", year: 2018, perfumer: "Hamid Merati-Kashani", description: "Свіжий мускусний аромат", notes: n(["Бергамот", "Мандарин"], ["Лаванда", "Герань", "Кардамон"], ["Мускус", "Кашмеран", "Гваяк"]) },
  { name: "Godolphin", brand: "Parfums de Marly", concentration: "edp", gender: "masculine", year: 2010, perfumer: "Quentin Bisch", description: "Шкіряно-фруктовий аромат", notes: n(["Слива", "Ірис", "Шафран"], ["Троянда", "Жасмин", "Шкіра"], ["Амбра", "Ваніль", "Кедр"]) },
  { name: "Kalan", brand: "Parfums de Marly", concentration: "edp", gender: "masculine", year: 2020, perfumer: "Quentin Bisch", description: "Цитрусово-пряний аромат", notes: n(["Апельсин", "Мандарин", "Лимон"], ["Імбир", "М'ята", "Рожевий перець"], ["Ветивер", "Мускус"]) },
  { name: "Greenley", brand: "Parfums de Marly", concentration: "edp", gender: "masculine", year: 2021, perfumer: "Quentin Bisch", description: "Зелений яблучний аромат", notes: n(["Зелене яблуко", "Бергамот", "Мандарин"], ["Конвалія", "Фіалка"], ["Мускус", "Ветивер", "Кедр"]) },
  { name: "Layton Exclusif", brand: "Parfums de Marly", concentration: "parfum", gender: "masculine", year: 2016, perfumer: "Hamid Merati-Kashani", description: "Ексклюзивна версія Layton", notes: n(["Яблуко", "М'ята"], ["Жасмин", "Фіалка"], ["Ваніль", "Бурштин", "Гваяк"]) },
  { name: "Delina", brand: "Parfums de Marly", concentration: "edp", gender: "feminine", year: 2017, perfumer: "Quentin Bisch", description: "Свіжий троянково-літчієвий аромат", notes: n(["Літчі", "Ревінь", "Бергамот"], ["Троянда", "Півонія", "Конвалія"], ["Мускус", "Кашмеран", "Ваніль"]) },
  { name: "Delina Exclusif", brand: "Parfums de Marly", concentration: "parfum", gender: "feminine", year: 2018, perfumer: "Quentin Bisch", description: "Інтенсивна версія Delina", notes: n(["Груша", "Літчі", "Бергамот"], ["Троянда", "Жасмин", "Ірис"], ["Уд", "Ваніль", "Мускус"]) },
  { name: "Cassili", brand: "Parfums de Marly", concentration: "edp", gender: "feminine", year: 2018, perfumer: "Hamid Merati-Kashani", description: "Фруктово-квітковий аромат", notes: n(["Яблуко", "Чорна смородина", "Бергамот"], ["Троянда", "Тубероза", "Жасмин"], ["Мускус", "Амбра", "Ваніль"]) },
  { name: "Meliora", brand: "Parfums de Marly", concentration: "edp", gender: "feminine", year: 2016, perfumer: "Quentin Bisch", description: "Квітково-фруктовий аромат", notes: n(["Єгипетський жасмин", "Мандарин"], ["Троянда", "Лілія", "Піон"], ["Кедр", "Мускус", "Кашмеран"]) },
  { name: "Habdan", brand: "Parfums de Marly", concentration: "edp", gender: "unisex", year: 2012, perfumer: "Quentin Bisch", description: "Теплий ладано-мускусний аромат", notes: n(["Яблуко", "Мандарин", "Шафран"], ["Корениця", "Мускатний горіх"], ["Ладан", "Ваніль", "Мускус"]) },
  { name: "Oajan", brand: "Parfums de Marly", concentration: "edp", gender: "unisex", year: 2012, perfumer: "Quentin Bisch", description: "Пряно-медовий аромат", notes: n(["Кориця", "Мед", "Мандарин"], ["Гвоздика", "Жасмин"], ["Бензоїн", "Ваніль", "Тонка"]) },
  { name: "Althair", brand: "Parfums de Marly", concentration: "edp", gender: "masculine", year: 2021, perfumer: "Quentin Bisch", description: "Солодкий яблучно-мускусний аромат", notes: n(["Яблуко", "Мандарин"], ["Бурштин", "Корениця"], ["Ваніль", "Мускус"]) },
  { name: "Galloway", brand: "Parfums de Marly", concentration: "edp", gender: "masculine", year: 2014, perfumer: "Hamid Merati-Kashani", description: "Свіжий цитрусовий аромат", notes: n(["Лимон", "Апельсин", "Бергамот"], ["Троянда", "Жасмин", "Нероли"], ["Мускус", "Амбра"]) },
  { name: "Darcy", brand: "Parfums de Marly", concentration: "edp", gender: "feminine", year: 2010, perfumer: "Quentin Bisch", description: "Елегантний квітковий аромат", notes: n(["Апельсин", "Бергамот"], ["Троянда", "Жасмин", "Ірис"], ["Пачулі", "Мускус", "Ваніль"]) },
  { name: "Safanad", brand: "Parfums de Marly", concentration: "edp", gender: "feminine", year: 2011, perfumer: "Quentin Bisch", description: "Свіжий квітково-фруктовий аромат", notes: n(["Апельсинова квітка", "Бергамот"], ["Жасмин", "Ірис"], ["Мускус", "Ваніль"]) },
];

// ════════════════════════════════════════════════════════
// MAISON FRANCIS KURKDJIAN (~15)
// ════════════════════════════════════════════════════════
const mfk: SeedFragrance[] = [
  { name: "Baccarat Rouge 540", brand: "Maison Francis Kurkdjian", concentration: "edp", gender: "unisex", year: 2015, perfumer: "Francis Kurkdjian", description: "Культовий амбровий аромат", notes: n(["Шафран", "Жасмин"], ["Кедр", "Амброксан"], ["Ялиновий бальзам", "Амбра"]) },
  { name: "Baccarat Rouge 540 Extrait", brand: "Maison Francis Kurkdjian", concentration: "parfum", gender: "unisex", year: 2017, perfumer: "Francis Kurkdjian", description: "Ексклюзивна версія BR540", notes: n(["Гіркий мигдаль", "Шафран"], ["Кедр", "Фіалка"], ["Ялиновий бальзам", "Амбра", "Мускус"]) },
  { name: "Gentle Fluidity Gold", brand: "Maison Francis Kurkdjian", concentration: "edp", gender: "unisex", year: 2019, perfumer: "Francis Kurkdjian", description: "М'який ваніль-мускусний аромат", notes: n(["Ялівець", "Коріандр", "Мускатний горіх"], ["Ваніль", "Амбра"], ["Мускус", "Сандал"]) },
  { name: "Gentle Fluidity Silver", brand: "Maison Francis Kurkdjian", concentration: "edp", gender: "unisex", year: 2019, perfumer: "Francis Kurkdjian", description: "Свіжий деревно-мускусний аромат", notes: n(["Ялівець", "Коріандр", "Мускатний горіх"], ["Амбра"], ["Мускус", "Кедр"]) },
  { name: "Grand Soir", brand: "Maison Francis Kurkdjian", concentration: "edp", gender: "unisex", year: 2016, perfumer: "Francis Kurkdjian", description: "Розкішний амбровий аромат", notes: n(["Бергамот", "Кориця"], ["Бензоїн", "Ладан"], ["Амбра", "Ваніль"]) },
  { name: "Oud Satin Mood", brand: "Maison Francis Kurkdjian", concentration: "edp", gender: "unisex", year: 2018, perfumer: "Francis Kurkdjian", description: "Шовковистий удовий аромат", notes: n(["Фіалка"], ["Роза Дамаск", "Уд"], ["Ваніль", "Бензоїн"]) },
  { name: "Amyris Homme", brand: "Maison Francis Kurkdjian", concentration: "edp", gender: "masculine", year: 2012, perfumer: "Francis Kurkdjian", description: "Елегантний деревний аромат", notes: n(["Рожевий перець", "Ірис"], ["Деревні ноти", "Амбра"], ["Мускус", "Ваніль"]) },
  { name: "Amyris Femme", brand: "Maison Francis Kurkdjian", concentration: "edp", gender: "feminine", year: 2012, perfumer: "Francis Kurkdjian", description: "Квітково-деревний аромат", notes: n(["Лимон", "Апельсинова квітка"], ["Ірис", "Жасмин"], ["Сандал", "Мускус"]) },
  { name: "Aqua Universalis", brand: "Maison Francis Kurkdjian", concentration: "edt", gender: "unisex", year: 2009, perfumer: "Francis Kurkdjian", description: "Свіжий цитрусово-мускусний аромат", notes: n(["Бергамот", "Лимон"], ["Конвалія", "Білий мускус"], ["Мускус", "Кедр"]) },
  { name: "À la rose", brand: "Maison Francis Kurkdjian", concentration: "edp", gender: "feminine", year: 2014, perfumer: "Francis Kurkdjian", description: "Витончений рожевий аромат", notes: n(["Бергамот", "Мандарин"], ["Роза Дамаск", "Роза Centifolia"], ["Мускус", "Кедр"]) },
  { name: "L'Homme À la rose", brand: "Maison Francis Kurkdjian", concentration: "edp", gender: "masculine", year: 2021, perfumer: "Francis Kurkdjian", description: "Чоловічий трояндовий аромат", notes: n(["Грейпфрут", "Лимон"], ["Роза Дамаск", "Шавлія"], ["Мускус", "Амбра"]) },
  { name: "Oud Extrait", brand: "Maison Francis Kurkdjian", concentration: "parfum", gender: "unisex", year: 2012, perfumer: "Francis Kurkdjian", description: "Чистий удовий аромат", notes: n(["Шафран", "Рожевий перець"], ["Уд"], ["Мускус", "Амбра"]) },
  { name: "Petit Matin", brand: "Maison Francis Kurkdjian", concentration: "edp", gender: "unisex", year: 2019, perfumer: "Francis Kurkdjian", description: "Легкий ранковий аромат", notes: n(["Літчі", "Лимон"], ["Жасмин", "Троянда"], ["Мускус", "Ірис"]) },
  { name: "724", brand: "Maison Francis Kurkdjian", concentration: "edp", gender: "unisex", year: 2022, perfumer: "Francis Kurkdjian", description: "Мінеральний міський аромат", notes: n(["Бергамот", "Рожевий перець"], ["Сандал", "Конвалія"], ["Мускус", "Білий кедр"]) },
  { name: "Aqua Vitae", brand: "Maison Francis Kurkdjian", concentration: "edt", gender: "unisex", year: 2013, perfumer: "Francis Kurkdjian", description: "Сонячний цитрусовий аромат", notes: n(["Мандарин", "Лимон", "Калабрійський бергамот"], ["Жасмин", "Конвалія"], ["Деревні ноти", "Мускус"]) },
];

// ════════════════════════════════════════════════════════
// VERSACE (~20)
// ════════════════════════════════════════════════════════
const versace: SeedFragrance[] = [
  { name: "Eros", brand: "Versace", concentration: "edt", gender: "masculine", year: 2012, perfumer: "Aurelien Guichard", description: "Чуттєвий м'ятно-ванільний аромат", notes: n(["М'ята", "Зелене яблуко", "Лимон"], ["Тонка", "Амброксан", "Герань"], ["Ваніль", "Ветивер", "Дубовий мох", "Кедр"]) },
  { name: "Eros", brand: "Versace", concentration: "edp", gender: "masculine", year: 2020, perfumer: "Nathalie Lorson", description: "Інтенсивна версія Eros", notes: n(["М'ята", "Лимон", "Зелене яблуко"], ["Герань", "Шавлія", "Тонка"], ["Ваніль", "Кедр", "Пачулі"]) },
  { name: "Eros Flame", brand: "Versace", concentration: "edp", gender: "masculine", year: 2018, perfumer: "Olivier Pescheux", description: "Пристрасна версія Eros", notes: n(["Мандарин", "Чорний перець", "Лимон"], ["Герань", "Троянда", "Перець"], ["Ваніль", "Сандал", "Тонка"]) },
  { name: "Dylan Blue", brand: "Versace", concentration: "edt", gender: "masculine", year: 2016, perfumer: "Alberto Morillas", description: "Свіжий акватичний аромат", notes: n(["Калабрійський бергамот", "Грейпфрут", "Інжир"], ["Фіалка", "Пачулі", "Амброксан"], ["Мускус", "Тонка", "Шафран"]) },
  { name: "Pour Homme", brand: "Versace", concentration: "edt", gender: "masculine", year: 2008, perfumer: "Alberto Morillas", description: "Середземноморський свіжий аромат", notes: n(["Лимон", "Бергамот", "Нероли"], ["Кедр", "Шавлія", "Амбра"], ["Мускус", "Тік"]) },
  { name: "Man Eau Fraîche", brand: "Versace", concentration: "edt", gender: "masculine", year: 2006, perfumer: "Olivier Cresp", description: "Легкий деревно-акватичний аромат", notes: n(["Білий лимон", "Карамбола", "Розмарин"], ["Полісандр", "Естрагон", "Шавлія"], ["Мускус", "Амбра", "Тік"]) },
  { name: "Bright Crystal", brand: "Versace", concentration: "edt", gender: "feminine", year: 2006, perfumer: "Alberto Morillas", description: "Свіжий квітково-фруктовий аромат", notes: n(["Гранат", "Юдзу", "Крижаний акорд"], ["Магнолія", "Півонія", "Лотос"], ["Мускус", "Амбра", "Червоне дерево"]) },
  { name: "Crystal Noir", brand: "Versace", concentration: "edp", gender: "feminine", year: 2004, perfumer: "Antoine Lie", description: "Таємничий східний аромат", notes: n(["Імбир", "Кардамон", "Перець"], ["Кокос", "Апельсинова квітка", "Гарденія"], ["Сандал", "Мускус", "Амбра"]) },
  { name: "Eros Pour Femme", brand: "Versace", concentration: "edp", gender: "feminine", year: 2014, perfumer: "Alberto Morillas", description: "Жіночий Eros — квітково-деревний", notes: n(["Лимон", "Бергамот", "Гранат"], ["Жасмин Самбак", "Конвалія", "Півонія"], ["Сандал", "Мускус", "Амброксан"]) },
  { name: "Dreamer", brand: "Versace", concentration: "edt", gender: "masculine", year: 1996, perfumer: "Nathalie Lorson", description: "Тютюново-квітковий аромат", notes: n(["Полин", "Мандарин", "Тютюн"], ["Ірис", "Конвалія", "Лін"], ["Амбра", "Тонка", "Мускус"]) },
  { name: "Yellow Diamond", brand: "Versace", concentration: "edt", gender: "feminine", year: 2011, perfumer: "Olivier Cresp", description: "Сяючий квітковий аромат", notes: n(["Лимон", "Бергамот", "Груша", "Нероли"], ["Мімоза", "Фрезія", "Водяна лілія", "Африканська маригольда"], ["Мускус", "Гваяк", "Амбра"]) },
  { name: "Pour Femme", brand: "Versace", concentration: "edp", gender: "feminine", year: 2007, perfumer: "Alberto Morillas", description: "Класичний жіночий аромат", notes: n(["Бергамот", "Маракуйя"], ["Жасмин", "Лотос"], ["Мускус", "Кедр"]) },
  { name: "L'Homme", brand: "Versace", concentration: "edt", gender: "masculine", year: 2008, perfumer: "Mark Buxton", description: "Свіжий деревний аромат", notes: n(["Бергамот", "Нероли"], ["Шавлія", "Кедр"], ["Мускус", "Амбра"]) },
  { name: "Eros Energy", brand: "Versace", concentration: "edt", gender: "masculine", year: 2024, perfumer: "Nathalie Lorson", description: "Енергійний цитрусовий аромат", notes: n(["Мандарин", "Лимон"], ["Лаванда", "Кардамон"], ["Мускус", "Кедр"]) },
  { name: "The Dreamer", brand: "Versace", concentration: "edt", gender: "masculine", year: 1996, perfumer: "Nathalie Lorson", description: "Тютюново-амбровий аромат", notes: n(["Тютюн", "Полин", "Мандарин"], ["Ірис", "Лін"], ["Амбра", "Тонка"]) },
  { name: "Blue Jeans", brand: "Versace", concentration: "edt", gender: "masculine", year: 1994, perfumer: "Jean-Pierre Bethouart", description: "Молодіжний свіжий аромат", notes: n(["Бергамот", "Цитрон", "Базилік"], ["Троянда", "Конвалія", "Мускатний горіх"], ["Мускус", "Кедр", "Сандал"]) },
  { name: "Versense", brand: "Versace", concentration: "edt", gender: "feminine", year: 2009, perfumer: "Alberto Morillas", description: "Свіжий зелений аромат", notes: n(["Зелений мандарин", "Бергамот", "Інжир"], ["Конвалія", "Жасмин", "Кардамон"], ["Кедр", "Мускус", "Оливкове дерево"]) },
  { name: "Bright Crystal Absolu", brand: "Versace", concentration: "edp", gender: "feminine", year: 2013, perfumer: "Alberto Morillas", description: "Інтенсивна версія Bright Crystal", notes: n(["Юдзу", "Гранат"], ["Півонія", "Магнолія", "Лотос"], ["Акажу", "Мускус", "Амбра"]) },
  { name: "Dylan Purple", brand: "Versace", concentration: "edp", gender: "feminine", year: 2022, perfumer: "Calice Becker", description: "Фруктово-квітковий аромат", notes: n(["Груша", "Бергамот"], ["Фрезія", "Конвалія", "Жасмин"], ["Мускус", "Стиракс"]) },
  { name: "Dylan Turquoise", brand: "Versace", concentration: "edt", gender: "feminine", year: 2020, perfumer: "Nathalie Lorson", description: "Морський свіжий аромат", notes: n(["Зірковий аніс", "Цитрусові"], ["Жасмин", "Фрезія"], ["Мускус", "Амбра"]) },
];

// ════════════════════════════════════════════════════════
// YSL (~20)
// ════════════════════════════════════════════════════════
const ysl: SeedFragrance[] = [
  { name: "La Nuit de l'Homme", brand: "Yves Saint Laurent", concentration: "edt", gender: "masculine", year: 2009, perfumer: "Anne Flipo", description: "Спокусливий кардамоново-ірисовий аромат", notes: n(["Кардамон", "Бергамот", "Лаванда"], ["Ірис", "Кедр", "Кумін"], ["Ветивер", "Тонка", "Амбра"]) },
  { name: "La Nuit de l'Homme Le Parfum", brand: "Yves Saint Laurent", concentration: "edp", gender: "masculine", year: 2014, perfumer: "Dominique Ropion", description: "Інтенсивна версія La Nuit", notes: n(["Бергамот", "Лаванда"], ["Ірис", "Кедр"], ["Бензоїн", "Тонка", "Ветивер"]) },
  { name: "Y", brand: "Yves Saint Laurent", concentration: "edp", gender: "masculine", year: 2018, perfumer: "Dominique Ropion", description: "Сучасний свіжий аромат", notes: n(["Яблуко", "Імбир", "Бергамот"], ["Шавлія", "Ялівець", "Герань"], ["Амброксан", "Кедр", "Тонка"]) },
  { name: "Y", brand: "Yves Saint Laurent", concentration: "edt", gender: "masculine", year: 2017, perfumer: "Dominique Ropion", description: "Легкий свіжий аромат", notes: n(["Яблуко", "Імбир", "Бергамот"], ["Шавлія", "Ялівець"], ["Ветивер", "Олібанум"]) },
  { name: "Y Le Parfum", brand: "Yves Saint Laurent", concentration: "parfum", gender: "masculine", year: 2021, perfumer: "Dominique Ropion", description: "Найконцентрованіша версія Y", notes: n(["Яблуко", "Імбир"], ["Шавлія", "Ірис"], ["Амброксан", "Кедр"]) },
  { name: "Libre", brand: "Yves Saint Laurent", concentration: "edp", gender: "feminine", year: 2019, perfumer: "Anne Flipo", description: "Лавандово-апельсиновий аромат свободи", notes: n(["Мандарин", "Лаванда", "Чорна смородина"], ["Жасмин", "Апельсинова квітка"], ["Мускус", "Кедр", "Ваніль"]) },
  { name: "Libre Intense", brand: "Yves Saint Laurent", concentration: "edp", gender: "feminine", year: 2020, perfumer: "Anne Flipo", description: "Більш насичена версія Libre", notes: n(["Лаванда", "Мандарин"], ["Жасмин", "Апельсинова квітка", "Троянда"], ["Ваніль", "Тонка", "Амбра"]) },
  { name: "Black Opium", brand: "Yves Saint Laurent", concentration: "edp", gender: "feminine", year: 2014, perfumer: "Nathalie Lorson", description: "Кавово-ванільний рок-аромат", notes: n(["Рожевий перець", "Апельсинова квітка", "Груша"], ["Кава", "Жасмин", "Гіркий мигдаль"], ["Ваніль", "Пачулі", "Кедр"]) },
  { name: "Black Opium Intense", brand: "Yves Saint Laurent", concentration: "edp", gender: "feminine", year: 2019, perfumer: "Nathalie Lorson", description: "Інтенсивна версія Black Opium", notes: n(["Аніс", "Мандарин"], ["Кава", "Жасмин"], ["Ваніль", "Лакриця", "Пачулі"]) },
  { name: "Mon Paris", brand: "Yves Saint Laurent", concentration: "edp", gender: "feminine", year: 2016, perfumer: "Olivier Cresp", description: "Пристрасний квітково-фруктовий аромат", notes: n(["Полуниця", "Малина", "Груша"], ["Жасмин", "Піон", "Нарцис"], ["Пачулі", "Амбра", "Мускус"]) },
  { name: "L'Homme", brand: "Yves Saint Laurent", concentration: "edt", gender: "masculine", year: 2006, perfumer: "Anne Flipo", description: "Елегантний імбирно-деревний аромат", notes: n(["Імбир", "Бергамот", "Лимон"], ["Базилік", "Фіалка", "Перець"], ["Ветивер", "Кедр", "Тонка"]) },
  { name: "L'Homme Ultime", brand: "Yves Saint Laurent", concentration: "edp", gender: "masculine", year: 2016, perfumer: "Dominique Ropion", description: "Сучасний елегантний аромат", notes: n(["Імбир", "Яблуко"], ["Мускатний горіх", "Герань"], ["Кедр", "Тонка", "Кашмеран"]) },
  { name: "Opium", brand: "Yves Saint Laurent", concentration: "edt", gender: "feminine", year: 1977, perfumer: "Jean Amic", description: "Легендарний східний аромат", notes: n(["Мандарин", "Слива", "Бергамот"], ["Гвоздика", "Жасмин", "Кориця"], ["Сандал", "Пачулі", "Ваніль", "Амбра"]) },
  { name: "Kouros", brand: "Yves Saint Laurent", concentration: "edt", gender: "masculine", year: 1981, perfumer: "Pierre Bourdon", description: "Сильний ароматичний класичний аромат", notes: n(["Коріандр", "Мускатна шавлія", "Полин"], ["Корениця", "Жасмин", "Конвалія"], ["Ладан", "Мускус", "Амбра"]) },
  { name: "Myslf", brand: "Yves Saint Laurent", concentration: "edp", gender: "masculine", year: 2023, perfumer: "Carlos Benaïm", description: "Квітковий чоловічий аромат", notes: n(["Бергамот", "Апельсинова квітка"], ["Апельсинова квітка", "Лаванда"], ["Пачулі", "Амброксан"]) },
  { name: "Rive Gauche", brand: "Yves Saint Laurent", concentration: "edt", gender: "feminine", year: 1970, perfumer: "Michel Hy", description: "Класичний альдегідно-квітковий аромат", notes: n(["Альдегіди", "Бергамот", "Персик"], ["Жасмин", "Троянда", "Іланг-іланг"], ["Ветивер", "Сандал", "Мускус"]) },
  { name: "Jazz", brand: "Yves Saint Laurent", concentration: "edt", gender: "masculine", year: 1988, perfumer: "Raymond Chaillan", description: "Ароматичний фужерний класик", notes: n(["Полин", "Бергамот", "Лаванда"], ["Базилік", "Герань", "Шавлія"], ["Кедр", "Мускус"]) },
  { name: "Paris", brand: "Yves Saint Laurent", concentration: "edp", gender: "feminine", year: 1983, perfumer: "Sophia Grojsman", description: "Романтичний рожево-фіалковий аромат", notes: n(["Бергамот", "Касис"], ["Троянда", "Фіалка", "Конвалія", "Ірис"], ["Сандал", "Мускус", "Амбра"]) },
  { name: "Tuxedo", brand: "Yves Saint Laurent", concentration: "edp", gender: "unisex", year: 2015, perfumer: "Juliette Karagueuzoglou", description: "Смокінгово-пачулевий аромат", notes: n(["Бергамот", "Рожевий перець"], ["Пачулі", "Спеції"], ["Кедр", "Мускус", "Амбра"]) },
  { name: "Caban", brand: "Yves Saint Laurent", concentration: "edp", gender: "unisex", year: 2015, perfumer: "Juliette Karagueuzoglou", description: "Деревний конопляний аромат", notes: n(["Бергамот", "Мандарин"], ["Конопля", "Лаванда"], ["Пачулі", "Кедр"]) },
];

// ════════════════════════════════════════════════════════
// GIORGIO ARMANI (~20)
// ════════════════════════════════════════════════════════
const armani: SeedFragrance[] = [
  { name: "Acqua di Gio", brand: "Giorgio Armani", concentration: "edt", gender: "masculine", year: 1996, perfumer: "Alberto Morillas", description: "Класичний морський аромат", notes: n(["Лайм", "Лимон", "Бергамот", "Жасмин", "Мандарин"], ["Кроне", "Нероли", "Коріандр", "Нутмег", "Персик", "Фрезія", "Гіацинт", "Рожевий перець"], ["Мускус", "Кедр", "Пачулі", "Амбра", "Дубовий мох"]) },
  { name: "Acqua di Gio Profumo", brand: "Giorgio Armani", concentration: "edp", gender: "masculine", year: 2015, perfumer: "Alberto Morillas", description: "Інтенсивна версія з ладаном", notes: n(["Бергамот", "Акватичні ноти"], ["Герань", "Шавлія", "Розмарин"], ["Ладан", "Пачулі", "Амбра"]) },
  { name: "Acqua di Gio Profondo", brand: "Giorgio Armani", concentration: "edp", gender: "masculine", year: 2020, perfumer: "Alberto Morillas", description: "Глибока акватична версія", notes: n(["Бергамот", "Зелений мандарин", "Акватичні ноти"], ["Кипарис", "Лаванда", "Розмарин"], ["Мускус", "Пачулі", "Амбра"]) },
  { name: "Code", brand: "Giorgio Armani", concentration: "edt", gender: "masculine", year: 2004, perfumer: "Antoine Maisondieu", description: "Спокусливий тонко-деревний аромат", notes: n(["Бергамот", "Лимон"], ["Зірчастий аніс", "Олівкова квітка"], ["Гваяк", "Тонка", "Шкіра"]) },
  { name: "Code Absolu", brand: "Giorgio Armani", concentration: "parfum", gender: "masculine", year: 2019, perfumer: "Antoine Maisondieu", description: "Ультра-спокусливий аромат", notes: n(["Зелений мандарин", "Яблуко"], ["Апельсинова квітка", "Кардамон"], ["Тонка", "Замша", "Ваніль"]) },
  { name: "Stronger With You", brand: "Giorgio Armani", concentration: "edt", gender: "masculine", year: 2017, perfumer: "Anne Flipo", description: "Теплий солодко-пряний аромат", notes: n(["Кардамон", "Рожевий перець", "Фіалка"], ["Шавлія", "Кориця"], ["Ваніль", "Каштан", "Амбра"]) },
  { name: "Stronger With You Intensely", brand: "Giorgio Armani", concentration: "edp", gender: "masculine", year: 2019, perfumer: "Anne Flipo", description: "Інтенсивний солодко-амбровий аромат", notes: n(["Рожевий перець", "Фіалка"], ["Корениця", "Тонка"], ["Амбра", "Ваніль", "Замша"]) },
  { name: "Stronger With You Absolutely", brand: "Giorgio Armani", concentration: "parfum", gender: "masculine", year: 2021, perfumer: "Anne Flipo", description: "Абсолютна версія — маршмеллоу", notes: n(["Лаванда", "М'ята"], ["Маршмеллоу", "Тонка"], ["Ваніль", "Амбра"]) },
  { name: "Si", brand: "Giorgio Armani", concentration: "edp", gender: "feminine", year: 2013, perfumer: "Christine Nagel", description: "Елегантний шипровий жіночий аромат", notes: n(["Касис", "Мандарин"], ["Троянда", "Фрезія", "Османтус"], ["Пачулі", "Ваніль", "Мускус"]) },
  { name: "Si Passione", brand: "Giorgio Armani", concentration: "edp", gender: "feminine", year: 2018, perfumer: "Julie Massé", description: "Пристрасний квітково-фруктовий аромат", notes: n(["Рожевий перець", "Груша", "Бергамот"], ["Жасмин", "Троянда", "Гелітроп"], ["Ваніль", "Кедр", "Пачулі"]) },
  { name: "My Way", brand: "Giorgio Armani", concentration: "edp", gender: "feminine", year: 2020, perfumer: "Carlos Benaïm", description: "Квітково-мускусний аромат", notes: n(["Бергамот", "Апельсинова квітка"], ["Тубероза", "Жасмин", "Ірис"], ["Мускус", "Кедр", "Ваніль"]) },
  { name: "Acqua di Gioia", brand: "Giorgio Armani", concentration: "edp", gender: "feminine", year: 2010, perfumer: "Loc Dong", description: "Свіжий акватичний жіночий аромат", notes: n(["Лимон", "М'ята", "Коричневий цукор"], ["Жасмин", "Рожевий перець"], ["Кедр", "Лабданум"]) },
  { name: "Privé", brand: "Giorgio Armani", concentration: "edp", gender: "masculine", year: 2007, perfumer: "Antoine Maisondieu", description: "Елегантний східно-деревний аромат", notes: n(["Бергамот", "Мандарин"], ["Апельсинова квітка", "Уд", "Мирра"], ["Сандал", "Амбра", "Тонка"]) },
  { name: "Code Profumo", brand: "Giorgio Armani", concentration: "parfum", gender: "masculine", year: 2016, perfumer: "Antoine Maisondieu", description: "Розкішний спокусливий аромат", notes: n(["Зелене яблуко", "Бергамот"], ["Апельсинова квітка", "Лаванда"], ["Тонка", "Амбра", "Шкіра"]) },
  { name: "Mania", brand: "Giorgio Armani", concentration: "edp", gender: "masculine", year: 2004, perfumer: "Jacques Cavallier", description: "Мускусно-деревний аромат", notes: n(["Мандарин", "Апельсин"], ["Мускатний горіх", "Кардамон"], ["Амбра", "Сандал"]) },
  { name: "In Love With You", brand: "Giorgio Armani", concentration: "edp", gender: "feminine", year: 2018, perfumer: "Anne Flipo", description: "Романтичний чуттєвий аромат", notes: n(["Вишня", "Малина", "Рожевий перець"], ["Троянда", "Жасмин", "Уд"], ["Ваніль", "Мускус", "Пачулі"]) },
  { name: "Si Fiori", brand: "Giorgio Armani", concentration: "edp", gender: "feminine", year: 2019, perfumer: "Julie Massé", description: "Легка квіткова версія Si", notes: n(["Чорна смородина", "Мандарин"], ["Конвалія", "Троянда", "Жасмин"], ["Мускус", "Білий кедр"]) },
  { name: "My Way Intense", brand: "Giorgio Armani", concentration: "edp", gender: "feminine", year: 2021, perfumer: "Carlos Benaïm", description: "Інтенсивна версія My Way", notes: n(["Бергамот", "Апельсинова квітка"], ["Тубероза", "Жасмин Самбак"], ["Мускус", "Сандал", "Ваніль"]) },
  { name: "Eau Pour Homme", brand: "Giorgio Armani", concentration: "edt", gender: "masculine", year: 1984, perfumer: "Roger Pellegrino", description: "Класичний ароматичний аромат", notes: n(["Бергамот", "Лимон", "Мандарин"], ["Шавлія", "Герань", "Кориця"], ["Сандал", "Ветивер", "Мускус"]) },
  { name: "Emporio Armani Diamonds", brand: "Giorgio Armani", concentration: "edp", gender: "feminine", year: 2007, perfumer: "Thierry Wasser", description: "Сяючий фруктово-квітковий аромат", notes: n(["Літчі", "Малина", "Бергамот"], ["Троянда", "Конвалія", "Фрезія"], ["Ветивер", "Кедр", "Пачулі"]) },
];

// ════════════════════════════════════════════════════════
// AMOUAGE (~20)
// ════════════════════════════════════════════════════════
const amouage: SeedFragrance[] = [
  { name: "Interlude Man", brand: "Amouage", concentration: "edp", gender: "masculine", year: 2012, perfumer: "Pierre Negrin", description: "Диміно-ладанний аромат", notes: n(["Орегано", "Бергамот", "Олібанум"], ["Уд", "Стиракс", "Ладан"], ["Амбра", "Сандал", "Пачулі"]) },
  { name: "Reflection Man", brand: "Amouage", concentration: "edp", gender: "masculine", year: 2007, perfumer: "Lucas Sieuzac", description: "Елегантний квітковий чоловічий аромат", notes: n(["Розмарин", "Водяна м'ята", "Рожевий перець"], ["Жасмин", "Ірис", "Нероли"], ["Сандал", "Кедр", "Пачулі"]) },
  { name: "Jubilation XXV", brand: "Amouage", concentration: "edp", gender: "masculine", year: 2007, perfumer: "Bertrand Duchaufour", description: "Багатий східний аромат", notes: n(["Ладан", "Апельсинова квітка", "Бергамот"], ["Мед", "Мирра", "Орхідея"], ["Уд", "Мускус", "Пачулі"]) },
  { name: "Memoir Man", brand: "Amouage", concentration: "edp", gender: "masculine", year: 2010, perfumer: "Lucas Sieuzac", description: "Деревно-пряний аромат", notes: n(["Полин", "Базилік", "Петитгрейн"], ["Ладан", "Ірис", "Троянда"], ["Ветивер", "Кедр", "Замша"]) },
  { name: "Dia Man", brand: "Amouage", concentration: "edp", gender: "masculine", year: 2002, perfumer: "Pierre Bourdon", description: "Свіжий квітковий чоловічий аромат", notes: n(["Бергамот", "Лимон", "Лист фіалки"], ["Троянда", "Конвалія", "Кориця"], ["Мускус", "Кедр", "Ветивер"]) },
  { name: "Epic Man", brand: "Amouage", concentration: "edp", gender: "masculine", year: 2009, perfumer: "Randa Hammami", description: "Димно-шкіряний аромат", notes: n(["Кардамон", "Кумін", "Рожевий перець"], ["Мускатний горіх", "Ладан", "Олібанум"], ["Шкіра", "Пачулі", "Мускус"]) },
  { name: "Gold Man", brand: "Amouage", concentration: "edp", gender: "masculine", year: 1983, perfumer: "Guy Robert", description: "Класичний ладанний аромат", notes: n(["Ладан", "Лаванда", "Мирра"], ["Жасмин", "Троянда", "Конвалія"], ["Сандал", "Пачулі", "Мускус"]) },
  { name: "Lyric Man", brand: "Amouage", concentration: "edp", gender: "masculine", year: 2008, perfumer: "Richard Herpin", description: "Зелений ароматичний аромат", notes: n(["Полин", "Мандарин", "Кумін"], ["Троянда", "Жасмин", "Ірис", "Ангеліка"], ["Мускус", "Сандал", "Амбра"]) },
  { name: "Sunshine Man", brand: "Amouage", concentration: "edp", gender: "masculine", year: 2016, perfumer: "Antonio Gardoni", description: "Теплий лавандово-медовий аромат", notes: n(["Лаванда", "Полин", "Мандарин"], ["Кориця", "Корениця", "Ладан"], ["Ваніль", "Амбра", "Бензоїн"]) },
  { name: "Beach Hut Man", brand: "Amouage", concentration: "edp", gender: "masculine", year: 2017, perfumer: "Antoine Lie", description: "Свіжий тропічний деревний аромат", notes: n(["Лемонграс", "Франжіпані", "Мандарин"], ["Кмин", "Герань", "Тирзистий перець"], ["Ветивер", "Тік", "Кедр"]) },
  { name: "Interlude Woman", brand: "Amouage", concentration: "edp", gender: "feminine", year: 2012, perfumer: "Pierre Negrin", description: "Загадковий ладанний жіночий аромат", notes: n(["Бергамот", "Ладан"], ["Мирра", "Опопонакс", "Троянда"], ["Кедр", "Амбра", "Ваніль"]) },
  { name: "Reflection Woman", brand: "Amouage", concentration: "edp", gender: "feminine", year: 2007, perfumer: "Lucas Sieuzac", description: "Водяно-квітковий аромат", notes: n(["Кавун", "Рожевий перець", "Мандарин"], ["Жасмин", "Іланг-іланг", "Магнолія"], ["Мускус", "Сандал", "Кедр"]) },
  { name: "Honour Man", brand: "Amouage", concentration: "edp", gender: "masculine", year: 2011, perfumer: "Bertrand Duchaufour", description: "Перечно-деревний аромат", notes: n(["Перець", "Полин", "М'ята"], ["Кориця", "Ладан", "Герань"], ["Ветивер", "Пачулі", "Мускус"]) },
  { name: "Overture Man", brand: "Amouage", concentration: "edp", gender: "masculine", year: 2019, perfumer: "Quentin Bisch", description: "Шоколадно-деревний аромат", notes: n(["Яблуко", "Імбир"], ["Какао", "Ладан"], ["Уд", "Бензоїн", "Амбра"]) },
  { name: "Material", brand: "Amouage", concentration: "edp", gender: "unisex", year: 2022, perfumer: "Quentin Bisch", description: "Мінеральний м'який аромат", notes: n(["Бергамот", "Петитгрейн"], ["Троянда", "Жасмин"], ["Мускус", "Амброксан"]) },
  { name: "Meander", brand: "Amouage", concentration: "edp", gender: "unisex", year: 2021, perfumer: "Quentin Bisch", description: "Фужерно-амбровий аромат", notes: n(["Лаванда", "Кардамон"], ["Ірис", "Олібанум"], ["Амбра", "Бензоїн"]) },
  { name: "Portrayal Man", brand: "Amouage", concentration: "edp", gender: "masculine", year: 2019, perfumer: "Annick Ménardo", description: "Пряний цитрусовий аромат", notes: n(["Бергамот", "Кардамон"], ["Уд", "Ладан"], ["Мускус", "Бензоїн"]) },
  { name: "Crimson Rocks", brand: "Amouage", concentration: "edp", gender: "unisex", year: 2021, perfumer: "Marie Salamagne", description: "Пряно-фруктовий аромат", notes: n(["Слива", "Шафран"], ["Олібанум", "Роза"], ["Мускус", "Уд"]) },
  { name: "Guidance", brand: "Amouage", concentration: "edp", gender: "unisex", year: 2023, perfumer: "Quentin Bisch", description: "М'який мускусно-деревний аромат", notes: n(["Бергамот", "Кардамон"], ["Ірис", "Жасмин"], ["Сандал", "Мускус"]) },
  { name: "Opus VII", brand: "Amouage", concentration: "edp", gender: "unisex", year: 2012, perfumer: "Bertrand Duchaufour", description: "Камфорно-ладанний аромат", notes: n(["Ладан", "Камфора", "Мандарин"], ["Олібанум", "Мирра"], ["Кедр", "Мускус"]) },
];

// ════════════════════════════════════════════════════════
// REMAINING NICHE / DESIGNER BRANDS
// ════════════════════════════════════════════════════════
const prada: SeedFragrance[] = [
  { name: "Luna Rossa Carbon", brand: "Prada", concentration: "edt", gender: "masculine", year: 2017, perfumer: "Daniela Andrier", description: "Свіжий мінеральний аромат", notes: n(["Бергамот", "Лаванда"], ["Амброксан", "Металеві ноти"], ["Пачулі", "Кедр"]) },
  { name: "Luna Rossa", brand: "Prada", concentration: "edt", gender: "masculine", year: 2012, perfumer: "Daniela Andrier", description: "Свіжий ароматичний аромат", notes: n(["Лаванда", "Шавлія"], ["Амброксан"], ["Пачулі", "Мускус"]) },
  { name: "Luna Rossa Ocean", brand: "Prada", concentration: "edt", gender: "masculine", year: 2021, perfumer: "Antoine Maisondieu", description: "Морський свіжий аромат", notes: n(["Бергамот", "Ірис"], ["Ветивер", "Мускатна шавлія"], ["Мускус", "Кашмеран"]) },
  { name: "L'Homme", brand: "Prada", concentration: "edt", gender: "masculine", year: 2016, perfumer: "Daniela Andrier", description: "Мінімалістичний деревний аромат", notes: n(["Нероли", "Ірис", "Бурштин"], ["Амброксан", "Пачулі"], ["Сандал", "Мускус"]) },
  { name: "L'Homme Intense", brand: "Prada", concentration: "edp", gender: "masculine", year: 2017, perfumer: "Daniela Andrier", description: "Інтенсивний чуттєвий аромат", notes: n(["Ірис", "Амбра"], ["Пачулі", "Шкіра"], ["Сандал", "Ваніль"]) },
  { name: "La Femme", brand: "Prada", concentration: "edp", gender: "feminine", year: 2016, perfumer: "Daniela Andrier", description: "Елегантний квітковий аромат", notes: n(["Франжіпані", "Мандарин"], ["Тубероза", "Жасмин"], ["Бджолиний віск", "Ваніль"]) },
  { name: "Candy", brand: "Prada", concentration: "edp", gender: "feminine", year: 2011, perfumer: "Daniela Andrier", description: "Солодкий гурманський аромат", notes: n(["Карамель"], ["Мускус", "Бензоїн"], ["Ваніль"]) },
  { name: "Infusion d'Iris", brand: "Prada", concentration: "edp", gender: "feminine", year: 2007, perfumer: "Daniela Andrier", description: "Класичний ірисовий аромат", notes: n(["Мандарин", "Нероли", "Апельсинова квітка"], ["Ірис", "Інценз"], ["Ветивер", "Кедр", "Бензоїн"]) },
  { name: "Paradoxe", brand: "Prada", concentration: "edp", gender: "feminine", year: 2022, perfumer: "Nadège Le Garlantezec", description: "Квітково-мускусний аромат", notes: n(["Бергамот", "Груша"], ["Жасмин", "Нероли"], ["Мускус", "Амбра"]) },
  { name: "Luna Rossa Black", brand: "Prada", concentration: "edp", gender: "masculine", year: 2018, perfumer: "Daniela Andrier", description: "Темний ангельсько-деревний аромат", notes: n(["Бергамот", "Ангеліка"], ["Амброксан", "Кумарін"], ["Пачулі", "Смола"]) },
];

const guerlain: SeedFragrance[] = [
  { name: "Shalimar", brand: "Guerlain", concentration: "edp", gender: "feminine", year: 1925, perfumer: "Jacques Guerlain", description: "Легендарний східний аромат", notes: n(["Бергамот", "Лимон", "Мандарин"], ["Жасмин", "Троянда", "Ірис"], ["Ваніль", "Тонка", "Ладан", "Амбра"]) },
  { name: "L'Homme Idéal", brand: "Guerlain", concentration: "edp", gender: "masculine", year: 2016, perfumer: "Thierry Wasser", description: "Мигдально-деревний аромат", notes: n(["Мигдаль", "Рожевий перець"], ["Лаванда", "Болгарська троянда"], ["Сандал", "Кумарін", "Кедр"]) },
  { name: "Mon Guerlain", brand: "Guerlain", concentration: "edp", gender: "feminine", year: 2017, perfumer: "Thierry Wasser", description: "Свіжий квітково-ванільний аромат", notes: n(["Лаванда", "Бергамот"], ["Жасмин Самбак", "Ірис"], ["Ваніль", "Сандал"]) },
  { name: "Habit Rouge", brand: "Guerlain", concentration: "edp", gender: "masculine", year: 1965, perfumer: "Jean-Paul Guerlain", description: "Класичний восточний чоловічий аромат", notes: n(["Лимон", "Бергамот", "Мандарин"], ["Кориця", "Троянда", "Гвоздика"], ["Ваніль", "Амбра", "Пачулі"]) },
  { name: "L'Instant de Guerlain", brand: "Guerlain", concentration: "edp", gender: "masculine", year: 2004, perfumer: "Mathilde Laurent", description: "Какаово-медовий аромат", notes: n(["Цитрусові", "Зірчастий аніс"], ["Какао", "Лаванда"], ["Пачулі", "Сандал", "Амбра"]) },
  { name: "Vetiver", brand: "Guerlain", concentration: "edt", gender: "masculine", year: 1961, perfumer: "Jean-Paul Guerlain", description: "Класичний ветиверний аромат", notes: n(["Тютюн", "Бергамот", "Лимон"], ["Перець", "Нутмег", "Герань"], ["Ветивер", "Тонка", "Тютюн"]) },
  { name: "L'Homme Idéal Extrême", brand: "Guerlain", concentration: "edp", gender: "masculine", year: 2020, perfumer: "Thierry Wasser", description: "Димно-деревний аромат", notes: n(["Мигдаль", "Перець"], ["Тютюн", "Лаванда"], ["Ваніль", "Бензоїн", "Смола"]) },
  { name: "Aqua Allegoria Bergamote Calabria", brand: "Guerlain", concentration: "edt", gender: "unisex", year: 2019, perfumer: "Thierry Wasser", description: "Свіжий цитрусовий аромат", notes: n(["Калабрійський бергамот", "Імбир"], ["Нероли", "Петитгрейн"], ["Білий мускус"]) },
  { name: "Mitsouko", brand: "Guerlain", concentration: "edp", gender: "feminine", year: 1919, perfumer: "Jacques Guerlain", description: "Легендарний шипровий аромат", notes: n(["Бергамот", "Персик"], ["Троянда", "Жасмин", "Конвалія"], ["Дубовий мох", "Ветивер", "Кориця"]) },
  { name: "La Petite Robe Noire", brand: "Guerlain", concentration: "edp", gender: "feminine", year: 2012, perfumer: "Thierry Wasser", description: "Вишнево-мигдальний аромат", notes: n(["Вишня", "Мигдаль", "Бергамот"], ["Троянда", "Чай", "Конвалія"], ["Тонка", "Ваніль", "Смола"]) },
  { name: "Spiritueuse Double Vanille", brand: "Guerlain", concentration: "edp", gender: "unisex", year: 2007, perfumer: "Sylvaine Delacourte", description: "Розкішний ванільний аромат", notes: n(["Бергамот", "Рожевий перець"], ["Ірис", "Ваніль"], ["Бензоїн", "Сандал"]) },
  { name: "Santal Royal", brand: "Guerlain", concentration: "edp", gender: "unisex", year: 2016, perfumer: "Thierry Wasser", description: "Удово-сандаловий аромат", notes: n(["Кориця", "Шафран"], ["Роза", "Жасмин"], ["Уд", "Сандал", "Мускус"]) },
];

const hermes: SeedFragrance[] = [
  { name: "Terre d'Hermès", brand: "Hermès", concentration: "edt", gender: "masculine", year: 2006, perfumer: "Jean-Claude Ellena", description: "Мінеральний цитрусово-деревний аромат", notes: n(["Апельсин", "Грейпфрут", "Кремінь"], ["Перець", "Пелагонія", "Рожевий перець"], ["Кедр", "Бензоїн", "Ветивер"]) },
  { name: "Terre d'Hermès", brand: "Hermès", concentration: "parfum", gender: "masculine", year: 2009, perfumer: "Jean-Claude Ellena", description: "Парфумна версія Terre", notes: n(["Апельсин", "Кремінь"], ["Перець", "Імбир"], ["Кедр", "Дубовий мох"]) },
  { name: "Un Jardin sur le Nil", brand: "Hermès", concentration: "edt", gender: "unisex", year: 2005, perfumer: "Jean-Claude Ellena", description: "Свіжий зелений нільський аромат", notes: n(["Зелений манго", "Лотос", "Калам"], ["Інжир", "Ладан"], ["Деревні ноти"]) },
  { name: "Un Jardin en Méditerranée", brand: "Hermès", concentration: "edt", gender: "unisex", year: 2003, perfumer: "Jean-Claude Ellena", description: "Середземноморський аромат", notes: n(["Інжир", "Кипарис"], ["Лимон", "Кедр"], ["Мускус"]) },
  { name: "Twilly d'Hermès", brand: "Hermès", concentration: "edp", gender: "feminine", year: 2017, perfumer: "Christine Nagel", description: "Імбирно-тубероза аромат", notes: n(["Імбир"], ["Тубероза", "Жасмин"], ["Сандал", "Ваніль"]) },
  { name: "Eau d'Orange Verte", brand: "Hermès", concentration: "cologne", gender: "unisex", year: 1979, perfumer: "Françoise Caron", description: "Освіжаючий цитрусовий одеколон", notes: n(["Лимон", "Апельсин", "Мандарин"], ["Нероли", "М'ята"], ["Дубовий мох", "Пачулі"]) },
  { name: "Jour d'Hermès", brand: "Hermès", concentration: "edp", gender: "feminine", year: 2013, perfumer: "Jean-Claude Ellena", description: "Квітковий ранковий аромат", notes: n(["Лимон", "Грейпфрут"], ["Жасмин", "Гарденія"], ["Мускус"]) },
  { name: "Voyage d'Hermès", brand: "Hermès", concentration: "edt", gender: "unisex", year: 2010, perfumer: "Jean-Claude Ellena", description: "Деревно-свіжий дорожній аромат", notes: n(["Кардамон", "Лимон"], ["Чай", "Мускус"], ["Деревні ноти"]) },
  { name: "H24", brand: "Hermès", concentration: "edt", gender: "masculine", year: 2021, perfumer: "Christine Nagel", description: "Металевий мінеральний аромат", notes: n(["Шавлія", "Нарцис"], ["Мускатна шавлія", "Нероли"], ["Мускус", "Деревні ноти"]) },
  { name: "Eau des Merveilles", brand: "Hermès", concentration: "edt", gender: "feminine", year: 2004, perfumer: "Ralf Schwieger", description: "Деревно-амбровий аромат", notes: n(["Апельсин", "Лимон"], ["Рожевий перець", "Еленіл"], ["Дубовий мох", "Амбра", "Кедр"]) },
  { name: "Eau de Rhubarbe Écarlate", brand: "Hermès", concentration: "cologne", gender: "unisex", year: 2016, perfumer: "Christine Nagel", description: "Свіжий ревеневий аромат", notes: n(["Ревінь", "Червоні ягоди"], ["Білий мускус"], ["Деревні ноти"]) },
  { name: "Concentré d'Orange Verte", brand: "Hermès", concentration: "edt", gender: "unisex", year: 2004, perfumer: "Jean-Claude Ellena", description: "Концентрований цитрус", notes: n(["Апельсин", "Лайм", "М'ята"], ["Дубовий мох"], ["Амбра"]) },
];

const xerjoff: SeedFragrance[] = [
  { name: "Naxos", brand: "Xerjoff", concentration: "edp", gender: "unisex", year: 2015, perfumer: "Chris Maurice", description: "Тютюново-медовий аромат", notes: n(["Лаванда", "Бергамот", "Лимон"], ["Мед", "Тютюн", "Кориця"], ["Кашмеран", "Тонка", "Ваніль"]) },
  { name: "Erba Pura", brand: "Xerjoff", concentration: "edp", gender: "unisex", year: 2019, perfumer: "Chris Maurice", description: "Фруктово-мускусний аромат", notes: n(["Апельсин", "Лимон Сицилійський", "Калабрійський бергамот"], ["Білий персик", "Фрукти"], ["Білий мускус", "Амбра"]) },
  { name: "Nio", brand: "Xerjoff", concentration: "edp", gender: "masculine", year: 2010, perfumer: "Chris Maurice", description: "Свіжий цитрусовий аромат", notes: n(["Лимон", "Лаванда", "Бергамот"], ["Герань", "Ялівець"], ["Мускус", "Кедр"]) },
  { name: "Alexandria II", brand: "Xerjoff", concentration: "edp", gender: "unisex", year: 2011, perfumer: "Chris Maurice", description: "Ваніль-мускусний аромат", notes: n(["Бергамот", "Персик"], ["Жасмин", "Ірис"], ["Ваніль", "Мускус", "Пачулі"]) },
  { name: "Renaissance", brand: "Xerjoff", concentration: "edp", gender: "masculine", year: 2010, perfumer: "Chris Maurice", description: "Цитрусово-деревний аромат", notes: n(["Лимон", "Бергамот"], ["Шавлія", "Ялівець"], ["Ветивер", "Мускус"]) },
  { name: "More Than Words", brand: "Xerjoff", concentration: "edp", gender: "unisex", year: 2017, perfumer: "Chris Maurice", description: "Трояндово-кавовий аромат", notes: n(["Шафран", "Малина"], ["Роза", "Кава", "Жасмин"], ["Мускус", "Амбра", "Кедр"]) },
  { name: "40 Knots", brand: "Xerjoff", concentration: "edp", gender: "unisex", year: 2017, perfumer: "Chris Maurice", description: "Свіжий морський аромат", notes: n(["Морська сіль", "Бергамот"], ["Базилік", "Жасмин"], ["Мускус", "Амбра"]) },
  { name: "Accento", brand: "Xerjoff", concentration: "edp", gender: "unisex", year: 2019, perfumer: "Chris Maurice", description: "Ананасово-пачуліний аромат", notes: n(["Ананас", "Яблуко", "Бергамот"], ["Жасмин", "Ірис"], ["Пачулі", "Ваніль", "Мускус"]) },
  { name: "Mefisto", brand: "Xerjoff", concentration: "edp", gender: "masculine", year: 2013, perfumer: "Chris Maurice", description: "Свіжий деревно-квітковий аромат", notes: n(["Бергамот", "Ялівець", "Елемі"], ["Фіалка", "Перець", "Троянда"], ["Пачулі", "Ветивер", "Мускус"]) },
  { name: "Ivory Route", brand: "Xerjoff", concentration: "edp", gender: "unisex", year: 2010, perfumer: "Chris Maurice", description: "Східний пряний аромат", notes: n(["Кардамон", "Шафран"], ["Ладан", "Мирра", "Роза"], ["Уд", "Амбра", "Мускус"]) },
  { name: "Opera", brand: "Xerjoff", concentration: "edp", gender: "unisex", year: 2023, perfumer: "Chris Maurice", description: "Фруктово-квітковий аромат", notes: n(["Мандарин", "Бергамот"], ["Жасмин", "Троянда"], ["Ваніль", "Мускус"]) },
  { name: "Starlight", brand: "Xerjoff", concentration: "parfum", gender: "unisex", year: 2015, perfumer: "Chris Maurice", description: "Солодкий удовий аромат", notes: n(["Шафран", "Перець"], ["Роза", "Уд"], ["Мускус", "Амбра"]) },
];

const nishane: SeedFragrance[] = [
  { name: "Hacivat", brand: "Nishane", concentration: "parfum", gender: "unisex", year: 2017, perfumer: "Jorge Lee", description: "Свіжий ананасово-деревний аромат", notes: n(["Ананас", "Бергамот", "Грейпфрут"], ["Жасмин", "Рожеве дерево", "Пачулі"], ["Дубовий мох", "Сандал"]) },
  { name: "Hundred Silent Ways", brand: "Nishane", concentration: "parfum", gender: "unisex", year: 2018, perfumer: "Jorge Lee", description: "Квітково-амбровий аромат", notes: n(["Мандарин", "Бергамот"], ["Жасмин", "Троянда", "Конвалія"], ["Амбра", "Мускус", "Ваніль"]) },
  { name: "Ani", brand: "Nishane", concentration: "parfum", gender: "unisex", year: 2019, perfumer: "Jorge Lee", description: "Ванільно-пряний аромат", notes: n(["Бергамот", "Кардамон"], ["Корениця", "Жасмин"], ["Ваніль", "Тонка", "Сандал"]) },
  { name: "Fan Your Flames", brand: "Nishane", concentration: "parfum", gender: "unisex", year: 2016, perfumer: "Jorge Lee", description: "Шафраново-рожевий аромат", notes: n(["Шафран", "Бергамот"], ["Роза", "Корениця"], ["Уд", "Мускус"]) },
  { name: "Wulong Cha", brand: "Nishane", concentration: "parfum", gender: "unisex", year: 2020, perfumer: "Jorge Lee", description: "Свіжий чайний аромат", notes: n(["Бергамот", "Апельсин"], ["Чай Улун", "Жасмин"], ["Мускус", "Кедр"]) },
  { name: "Nanshe", brand: "Nishane", concentration: "parfum", gender: "unisex", year: 2020, perfumer: "Nathalie Lorson", description: "Свіжий озерний аромат", notes: n(["Бергамот", "Лимон"], ["Жасмин", "Герань"], ["Мускус", "Амбра"]) },
  { name: "Sultan Vetiver", brand: "Nishane", concentration: "parfum", gender: "unisex", year: 2012, perfumer: "Jorge Lee", description: "Ветиверно-шкіряний аромат", notes: n(["Бергамот", "Полин"], ["Ветивер", "Шкіра", "Ірис"], ["Амбра", "Мускус"]) },
  { name: "Ege", brand: "Nishane", concentration: "parfum", gender: "unisex", year: 2020, perfumer: "Jorge Lee", description: "Морський квітковий аромат", notes: n(["Морські ноти", "Мандарин"], ["Жасмин", "Троянда"], ["Мускус", "Сандал"]) },
  { name: "Vain & Naïve", brand: "Nishane", concentration: "parfum", gender: "unisex", year: 2016, perfumer: "Jorge Lee", description: "Квітково-фруктовий аромат", notes: n(["Персик", "Бергамот"], ["Троянда", "Жасмин"], ["Мускус", "Кашмеран"]) },
  { name: "Afrika Olifant", brand: "Nishane", concentration: "parfum", gender: "unisex", year: 2017, perfumer: "Jorge Lee", description: "Пряний фруктовий аромат", notes: n(["Ананас", "Бергамот"], ["Перець", "Олібанум"], ["Ваніль", "Мускус"]) },
  { name: "B-612", brand: "Nishane", concentration: "parfum", gender: "unisex", year: 2014, perfumer: "Jorge Lee", description: "Свіжий зелений аромат", notes: n(["Бергамот", "Мандарин", "Шавлія"], ["Лаванда", "Герань"], ["Мускус", "Кедр"]) },
  { name: "Tempfluo", brand: "Nishane", concentration: "parfum", gender: "unisex", year: 2015, perfumer: "Jorge Lee", description: "Фруктово-квітковий аромат", notes: n(["Персик", "Малина", "Бергамот"], ["Жасмин", "Ірис"], ["Пачулі", "Ваніль"]) },
];

const initio: SeedFragrance[] = [
  { name: "Side Effect", brand: "Initio", concentration: "edp", gender: "unisex", year: 2018, perfumer: "Alberto Morillas", description: "Ванільно-тютюновий аромат", notes: n(["Корениця", "Ром"], ["Тютюн", "Гвоздика"], ["Ваніль", "Бензоїн", "Кашмеран"]) },
  { name: "Rehab", brand: "Initio", concentration: "edp", gender: "unisex", year: 2018, perfumer: "Alberto Morillas", description: "Мускусно-лавандовий аромат", notes: n(["Лаванда", "Петитгрейн"], ["Мускус", "Шавлія"], ["Кашмеран", "Кедр"]) },
  { name: "Oud for Greatness", brand: "Initio", concentration: "edp", gender: "unisex", year: 2018, perfumer: "Alberto Morillas", description: "Потужний удовий аромат", notes: n(["Шафран", "Мускатний горіх"], ["Уд", "Лаванда"], ["Мускус", "Амбра"]) },
  { name: "Musk Therapy", brand: "Initio", concentration: "edp", gender: "unisex", year: 2018, perfumer: "Alberto Morillas", description: "Чистий мускусний аромат", notes: n(["Бергамот"], ["Мускус", "Рис"], ["Сандал", "Амбра"]) },
  { name: "Atomic Rose", brand: "Initio", concentration: "edp", gender: "unisex", year: 2018, perfumer: "Alberto Morillas", description: "Інтенсивний трояндовий аромат", notes: n(["Роза", "Софора"], ["Магнолія", "Жасмин"], ["Мускус", "Амбра"]) },
  { name: "Absolute Aphrodisiac", brand: "Initio", concentration: "edp", gender: "unisex", year: 2017, perfumer: "Alberto Morillas", description: "Ванільно-шоколадний аромат", notes: n(["Ваніль", "Какао"], ["Рум", "Мускус"], ["Сандал", "Кашмеран"]) },
  { name: "High Frequency", brand: "Initio", concentration: "edp", gender: "unisex", year: 2020, perfumer: "Alberto Morillas", description: "Свіжий мускусний аромат", notes: n(["Бергамот", "Імбир"], ["Мускус", "Конвалія"], ["Сандал", "Амбра"]) },
  { name: "Blessed Baraka", brand: "Initio", concentration: "edp", gender: "unisex", year: 2018, perfumer: "Alberto Morillas", description: "Деревно-ванільний аромат", notes: n(["Бергамот", "Шафран"], ["Уд", "Олібанум"], ["Ваніль", "Мускус"]) },
  { name: "Psychedelic Love", brand: "Initio", concentration: "edp", gender: "unisex", year: 2020, perfumer: "Alberto Morillas", description: "Рожево-мускусний аромат", notes: n(["Троянда", "Гелітроп"], ["Мускус", "Фіалка"], ["Амбра", "Кашмеран"]) },
  { name: "Narcotic Delight", brand: "Initio", concentration: "edp", gender: "unisex", year: 2021, perfumer: "Alberto Morillas", description: "Кавово-ванільний аромат", notes: n(["Кава", "Чорна смородина"], ["Ваніль", "Жасмин"], ["Мускус", "Бензоїн"]) },
];

const byredo: SeedFragrance[] = [
  { name: "Gypsy Water", brand: "Byredo", concentration: "edp", gender: "unisex", year: 2008, perfumer: "Olivia Giacobetti", description: "Ромський ліс — сосна та ваніль", notes: n(["Бергамот", "Лимон", "Перець"], ["Ладан", "Ялівець", "Сосна"], ["Сандал", "Ваніль", "Амбра"]) },
  { name: "Bal d'Afrique", brand: "Byredo", concentration: "edp", gender: "unisex", year: 2009, perfumer: "Jérôme Epinette", description: "Африканський деревно-квітковий аромат", notes: n(["Бергамот", "Лимон", "Нероли", "Африканська маригольда"], ["Жасмин", "Фіалка", "Кикеліба"], ["Ветивер", "Чорний мускус", "Кедр"]) },
  { name: "Mojave Ghost", brand: "Byredo", concentration: "edp", gender: "unisex", year: 2014, perfumer: "Jérôme Epinette", description: "Деревно-мускусний аромат", notes: n(["Нероли", "Груша", "Амброксан"], ["Фіалка", "Магнолія", "Сандал"], ["Мускус", "Кедр", "Амбра"]) },
  { name: "Blanche", brand: "Byredo", concentration: "edp", gender: "feminine", year: 2009, perfumer: "Jérôme Epinette", description: "Чистий білий мускусний аромат", notes: n(["Альдегіди", "Рожевий перець"], ["Фіалка", "Нероли", "Піон"], ["Мускус", "Сандал", "Блонд дерево"]) },
  { name: "La Tulipe", brand: "Byredo", concentration: "edp", gender: "feminine", year: 2010, perfumer: "Jérôme Epinette", description: "Свіжий тюльпановий аромат", notes: n(["Фрезія", "Циклон"], ["Тюльпан", "Конвалія", "Троянда"], ["Ветивер", "Кедр"]) },
  { name: "Rose of No Man's Land", brand: "Byredo", concentration: "edp", gender: "unisex", year: 2015, perfumer: "Jérôme Epinette", description: "Трояндово-малиновий аромат", notes: n(["Рожевий перець", "Турецька троянда"], ["Малина", "Троянда", "Пахорощи"], ["Папірус", "Білий амбер"]) },
  { name: "Bibliothèque", brand: "Byredo", concentration: "edp", gender: "unisex", year: 2017, perfumer: "Ben Gorham", description: "Бібліотечний деревний аромат", notes: n(["Персик", "Слива"], ["Фіалка", "Піон"], ["Ваніль", "Пачулі", "Шкіра"]) },
  { name: "Mumbai Noise", brand: "Byredo", concentration: "edp", gender: "unisex", year: 2021, perfumer: "Jérôme Epinette", description: "Теплий деревно-шкіряний аромат", notes: n(["Шафран", "Кофе"], ["Уд", "Сандал"], ["Мускус", "Шкіра"]) },
  { name: "Oud Immortel", brand: "Byredo", concentration: "edp", gender: "unisex", year: 2010, perfumer: "Olivia Giacobetti", description: "Димний удовий аромат", notes: n(["Ладан", "Лимонграс", "Кардамон"], ["Рожеве дерево", "Пачулі", "Папірус"], ["Уд", "Мускус"]) },
  { name: "Eleventh Hour", brand: "Byredo", concentration: "edp", gender: "unisex", year: 2018, perfumer: "Jérôme Epinette", description: "Теплий інжирно-рожевий аромат", notes: n(["Інжир", "Бергамот"], ["Троянда", "Рум"], ["Кашемір", "Амбра"]) },
];

const kilian: SeedFragrance[] = [
  { name: "Angels' Share", brand: "Kilian", concentration: "edp", gender: "unisex", year: 2020, perfumer: "Benoît Lapouza", description: "Коньячно-коричний аромат", notes: n(["Когнак", "Кориця"], ["Уд", "Дуб", "Праліне"], ["Тонка", "Ваніль", "Сандал"]) },
  { name: "Love, Don't Be Shy", brand: "Kilian", concentration: "edp", gender: "unisex", year: 2007, perfumer: "Calice Becker", description: "Солодкий маршмеллоу аромат", notes: n(["Нероли", "Рожевий перець", "Кориця"], ["Жасмин", "Ірис", "Апельсинова квітка"], ["Маршмеллоу", "Мускус", "Ваніль", "Цукрова карамель"]) },
  { name: "Good Girl Gone Bad", brand: "Kilian", concentration: "edp", gender: "feminine", year: 2012, perfumer: "Alberto Morillas", description: "Квітково-фруктовий аромат", notes: n(["Травесія", "Нарцис"], ["Жасмин", "Тубероза", "Роза Май"], ["Амбра", "Кедр", "Мускус"]) },
  { name: "Straight to Heaven", brand: "Kilian", concentration: "edp", gender: "masculine", year: 2007, perfumer: "Sidonie Lancesseur", description: "Ром-ваніль-деревний аромат", notes: n(["Ром", "Перець"], ["Кедр", "Ветивер"], ["Мускус", "Ваніль"]) },
  { name: "Black Phantom", brand: "Kilian", concentration: "edp", gender: "unisex", year: 2017, perfumer: "Lucas Sieuzac", description: "Шоколадно-ромовий аромат", notes: n(["Ром", "Карамель"], ["Кава", "Роза"], ["Сандал", "Цукор", "Мускус"]) },
  { name: "Intoxicated", brand: "Kilian", concentration: "edp", gender: "unisex", year: 2014, perfumer: "Calice Becker", description: "Кавово-кардамоновий аромат", notes: n(["Кардамон", "Мускатний горіх"], ["Кава", "Роза"], ["Мускус", "Какао"]) },
  { name: "Rolling in Love", brand: "Kilian", concentration: "edp", gender: "unisex", year: 2019, perfumer: "Calice Becker", description: "М'який ірисово-мускусний аромат", notes: n(["Ірис", "Бергамот"], ["Жасмин", "Амбра"], ["Мускус", "Сандал"]) },
  { name: "Moonlight in Heaven", brand: "Kilian", concentration: "edp", gender: "unisex", year: 2016, perfumer: "Calice Becker", description: "Тропічний манго аромат", notes: n(["Манго", "Рожевий грейпфрут"], ["Рис", "Кокос"], ["Ветивер", "Мускус"]) },
  { name: "Vodka on the Rocks", brand: "Kilian", concentration: "edp", gender: "unisex", year: 2017, perfumer: "Sidonie Lancesseur", description: "Свіжий цитрусовий аромат", notes: n(["Лимон", "Ревінь"], ["Мускатна шавлія", "Шавлія"], ["Амброксан", "Мускус"]) },
  { name: "Princess", brand: "Kilian", concentration: "edp", gender: "feminine", year: 2022, perfumer: "Alberto Morillas", description: "Зелений чайний аромат", notes: n(["Зелений чай", "Імбир"], ["Жасмин", "Мускус"], ["Кедр", "Амбра"]) },
];

const montale: SeedFragrance[] = [
  { name: "Intense Café", brand: "Montale", concentration: "edp", gender: "unisex", year: 2013, perfumer: "Pierre Montale", description: "Кавово-рожевий аромат", notes: n(["Кава", "Флердоранж"], ["Роза", "Ваніль"], ["Амбра", "Білий мускус"]) },
  { name: "Chocolate Greedy", brand: "Montale", concentration: "edp", gender: "unisex", year: 2007, perfumer: "Pierre Montale", description: "Шоколадно-ванільний аромат", notes: n(["Какао", "Кава"], ["Апельсин", "Ваніль"], ["Тонка", "Мускус"]) },
  { name: "Black Aoud", brand: "Montale", concentration: "edp", gender: "unisex", year: 2006, perfumer: "Pierre Montale", description: "Рожево-удовий аромат", notes: n(["Троянда", "Мандарин"], ["Уд", "Пачулі"], ["Мускус", "Амбра"]) },
  { name: "Roses Musk", brand: "Montale", concentration: "edp", gender: "feminine", year: 2009, perfumer: "Pierre Montale", description: "Рожево-мускусний аромат", notes: n(["Троянда", "Бергамот"], ["Жасмин", "Роза Дамаск"], ["Мускус", "Амбра"]) },
  { name: "Oud Wood", brand: "Montale", concentration: "edp", gender: "unisex", year: 2007, perfumer: "Pierre Montale", description: "Деревно-удовий аромат", notes: n(["Ладан"], ["Уд", "Кедр"], ["Сандал", "Мускус"]) },
  { name: "Arabians Tonka", brand: "Montale", concentration: "edp", gender: "unisex", year: 2019, perfumer: "Pierre Montale", description: "Тонко-амбровий аромат", notes: n(["Мигдаль", "Лаванда"], ["Ваніль", "Какао"], ["Тонка", "Амбра"]) },
  { name: "Honey Aoud", brand: "Montale", concentration: "edp", gender: "unisex", year: 2010, perfumer: "Pierre Montale", description: "Медово-удовий аромат", notes: n(["Мед", "Троянда"], ["Уд", "Пачулі"], ["Мускус", "Амбра"]) },
  { name: "Starry Nights", brand: "Montale", concentration: "edp", gender: "unisex", year: 2016, perfumer: "Pierre Montale", description: "Східний пряний аромат", notes: n(["Кмин", "Шафран"], ["Уд", "Троянда"], ["Мускус", "Амбра"]) },
];

const mancera: SeedFragrance[] = [
  { name: "Cedrat Boise", brand: "Mancera", concentration: "edp", gender: "unisex", year: 2011, perfumer: "Pierre Montale", description: "Цитрусово-деревний аромат", notes: n(["Сицилійський лимон", "Чорна смородина", "Спеції"], ["Жасмин", "Ялівець", "Кардамон"], ["Пачулі", "Дубовий мох", "Сандал", "Кедр", "Шкіра"]) },
  { name: "Instant Crush", brand: "Mancera", concentration: "edp", gender: "unisex", year: 2019, perfumer: "Pierre Montale", description: "Солодкий ваніль-мускусний аромат", notes: n(["Бергамот", "Рожевий перець"], ["Троянда", "Жасмин"], ["Ваніль", "Мускус", "Амбра"]) },
  { name: "Red Tobacco", brand: "Mancera", concentration: "edp", gender: "unisex", year: 2017, perfumer: "Pierre Montale", description: "Тютюново-пряний аромат", notes: n(["Шафран", "Кориця", "Кумін"], ["Жасмин", "Олібанум", "Ірис"], ["Тютюн", "Ваніль", "Пачулі", "Сандал"]) },
  { name: "Roses Vanille", brand: "Mancera", concentration: "edp", gender: "feminine", year: 2011, perfumer: "Pierre Montale", description: "Рожево-ванільний аромат", notes: n(["Лимон", "Роза"], ["Жасмин", "Слива"], ["Ваніль", "Кедр", "Мускус"]) },
  { name: "Aoud Lemon Mint", brand: "Mancera", concentration: "edp", gender: "unisex", year: 2015, perfumer: "Pierre Montale", description: "Свіжий лимонно-м'ятний аромат", notes: n(["Лимон", "М'ята", "Бергамот"], ["Троянда", "Жасмин"], ["Уд", "Амбра", "Мускус"]) },
  { name: "Lemon Line", brand: "Mancera", concentration: "edp", gender: "unisex", year: 2016, perfumer: "Pierre Montale", description: "Яскравий цитрусовий аромат", notes: n(["Лимон", "Апельсин"], ["Нероли", "Петитгрейн"], ["Мускус", "Амбра"]) },
  { name: "Wild Fruits", brand: "Mancera", concentration: "edp", gender: "unisex", year: 2017, perfumer: "Pierre Montale", description: "Дикий фруктовий аромат", notes: n(["Слива", "Чорна смородина"], ["Малина", "Жасмин"], ["Сандал", "Мускус"]) },
  { name: "Black Gold", brand: "Mancera", concentration: "edp", gender: "masculine", year: 2017, perfumer: "Pierre Montale", description: "Пряний шкіряний аромат", notes: n(["Кардамон", "Перець"], ["Ладан", "Шкіра"], ["Сандал", "Мускус"]) },
];

const dolceGabbana: SeedFragrance[] = [
  { name: "The One", brand: "Dolce & Gabbana", concentration: "edp", gender: "masculine", year: 2008, perfumer: "Olivier Polge", description: "Елегантний пряно-деревний аромат", notes: n(["Грейпфрут", "Коріандр", "Базилік"], ["Імбир", "Кардамон", "Апельсинова квітка"], ["Кедр", "Амбра", "Тонка"]) },
  { name: "The One Eau de Toilette", brand: "Dolce & Gabbana", concentration: "edt", gender: "masculine", year: 2008, perfumer: "Olivier Polge", description: "Легша версія The One", notes: n(["Грейпфрут", "Коріандр"], ["Імбир", "Кардамон"], ["Кедр", "Амбра"]) },
  { name: "Light Blue", brand: "Dolce & Gabbana", concentration: "edt", gender: "feminine", year: 2001, perfumer: "Olivier Cresp", description: "Свіжий середземноморський аромат", notes: n(["Сицилійський лимон", "Яблуко", "Колокольчик"], ["Жасмин", "Бамбук", "Біла троянда"], ["Кедр", "Мускус", "Амбра"]) },
  { name: "Light Blue Pour Homme", brand: "Dolce & Gabbana", concentration: "edt", gender: "masculine", year: 2007, perfumer: "Olivier Cresp", description: "Свіжий цитрусовий чоловічий аромат", notes: n(["Сицилійський мандарин", "Бергамот", "Грейпфрут"], ["Розмарин", "Перець", "Рожеве дерево"], ["Мускус", "Дубовий мох", "Ладан"]) },
  { name: "K by Dolce & Gabbana", brand: "Dolce & Gabbana", concentration: "edp", gender: "masculine", year: 2020, perfumer: "Daphné Bugey", description: "Пряно-деревний аромат", notes: n(["Кров'яний апельсин", "Ялівець", "Перець"], ["Шавлія", "Герань"], ["Пачулі", "Кедр"]) },
  { name: "Pour Femme", brand: "Dolce & Gabbana", concentration: "edp", gender: "feminine", year: 2012, perfumer: "Olivier Polge", description: "Класичний жіночий аромат", notes: n(["Нероли", "Малина", "Мандарин"], ["Жасмин", "Апельсинова квітка"], ["Мускус", "Кашмеран", "Маршмеллоу"]) },
  { name: "Devotion", brand: "Dolce & Gabbana", concentration: "edp", gender: "feminine", year: 2022, perfumer: "Olivier Cresp", description: "Цитрусово-солодкий аромат", notes: n(["Лимон", "Апельсин"], ["Лаванда", "Ромовий абсолю"], ["Ваніль", "Кедр"]) },
  { name: "The One for Her", brand: "Dolce & Gabbana", concentration: "edp", gender: "feminine", year: 2006, perfumer: "Olivier Polge", description: "Теплий квітковий аромат", notes: n(["Мандарин", "Персик", "Літчі"], ["Жасмин", "Конвалія", "Слива"], ["Ветивер", "Ваніль", "Амбра"]) },
];

const givenchy: SeedFragrance[] = [
  { name: "Gentleman", brand: "Givenchy", concentration: "edp", gender: "masculine", year: 2018, perfumer: "Olivier Cresp", description: "Елегантний ірисово-деревний аромат", notes: n(["Лаванда", "Перець"], ["Ірис", "Пачулі"], ["Кедр", "Тонка"]) },
  { name: "Gentleman Réserve Privée", brand: "Givenchy", concentration: "edp", gender: "masculine", year: 2022, perfumer: "Olivier Cresp", description: "Вишукана версія Gentleman", notes: n(["Ірис", "Апельсинова квітка"], ["Ваніль", "Лаванда"], ["Кедр", "Бензоїн"]) },
  { name: "L'Interdit", brand: "Givenchy", concentration: "edp", gender: "feminine", year: 2018, perfumer: "Dominique Ropion", description: "Заборонений квітковий аромат", notes: n(["Апельсинова квітка", "Груша"], ["Тубероза", "Жасмин"], ["Ветивер", "Пачулі", "Амброксан"]) },
  { name: "Irresistible", brand: "Givenchy", concentration: "edp", gender: "feminine", year: 2020, perfumer: "Fanny Bal", description: "Неспростовний квітково-фруктовий", notes: n(["Груша", "Амброксан"], ["Троянда", "Ірис"], ["Мускус", "Кедр"]) },
  { name: "Pi", brand: "Givenchy", concentration: "edt", gender: "masculine", year: 1998, perfumer: "Alberto Morillas", description: "Теплий ваніль-деревний аромат", notes: n(["Мандарин", "Розмарин", "Естрагон"], ["Нероли", "Герань", "Кориця"], ["Ваніль", "Кедр", "Тонка"]) },
  { name: "Play Intense", brand: "Givenchy", concentration: "edt", gender: "masculine", year: 2008, perfumer: "Lucas Sieuzac", description: "Пряно-деревний аромат", notes: n(["Бергамот", "Мандарин"], ["Кава", "Перець", "Амирис"], ["Ветивер", "Пачулі"]) },
  { name: "Gentleman Boisée", brand: "Givenchy", concentration: "edp", gender: "masculine", year: 2020, perfumer: "Olivier Cresp", description: "Деревний Gentleman", notes: n(["Кориця", "Кардамон"], ["Ірис", "Какао"], ["Сандал", "Кедр"]) },
  { name: "L'Interdit Rouge", brand: "Givenchy", concentration: "edp", gender: "feminine", year: 2021, perfumer: "Dominique Ropion", description: "Інтенсивна версія L'Interdit", notes: n(["Апельсинова квітка", "Шафран"], ["Тубероза", "Жасмин"], ["Уд", "Ваніль"]) },
  { name: "Ange ou Démon", brand: "Givenchy", concentration: "edp", gender: "feminine", year: 2006, perfumer: "Olivier Cresp", description: "Містичний квітковий аромат", notes: n(["Шафран", "Мандарин"], ["Конвалія", "Орхідея", "Жасмин"], ["Кедр", "Тонка", "Ваніль"]) },
  { name: "Very Irresistible", brand: "Givenchy", concentration: "edt", gender: "feminine", year: 2003, perfumer: "Dominique Ropion", description: "Свіжий рожевий аромат", notes: n(["Зірчастий аніс", "Лимон", "Троянда"], ["Троянда Centifolia", "Піон", "Фіалка"], ["Мускус", "Пачулі"]) },
];

const valentino: SeedFragrance[] = [
  { name: "Uomo Born in Roma", brand: "Valentino", concentration: "edt", gender: "masculine", year: 2019, perfumer: "Amandine Marie", description: "Пряний деревний аромат", notes: n(["Грейпфрут", "Имбирь"], ["Шавлія", "Ладан"], ["Ветивер", "Гваяк", "Кедр"]) },
  { name: "Donna Born in Roma", brand: "Valentino", concentration: "edp", gender: "feminine", year: 2019, perfumer: "Sonia Constant", description: "Квітково-гурманський аромат", notes: n(["Чорна смородина", "Бергамот"], ["Жасмин", "Троянда"], ["Кашмеран", "Бурбонська ваніль"]) },
  { name: "Uomo Intense", brand: "Valentino", concentration: "edp", gender: "masculine", year: 2016, perfumer: "Olivier Polge", description: "Шкіряно-ірисовий аромат", notes: n(["Мирт", "Бергамот"], ["Ірис", "Шкіра", "Кава"], ["Тонка", "Гваяк"]) },
  { name: "Voce Viva", brand: "Valentino", concentration: "edp", gender: "feminine", year: 2020, perfumer: "Amandine Marie", description: "Квітково-деревний аромат", notes: n(["Бергамот", "Мандарин"], ["Гарденія", "Апельсинова квітка"], ["Мускус", "Кедр", "Сандал"]) },
  { name: "Born in Roma Coral Fantasy", brand: "Valentino", concentration: "edt", gender: "masculine", year: 2022, perfumer: "Amandine Marie", description: "Свіжий фруктовий аромат", notes: n(["Грейпфрут", "Апельсин"], ["Шавлія", "М'ята"], ["Ветивер", "Мускус"]) },
  { name: "Born in Roma Yellow Dream", brand: "Valentino", concentration: "edt", gender: "feminine", year: 2021, perfumer: "Sonia Constant", description: "Цитрусовий квітковий аромат", notes: n(["Лимон", "Бергамот"], ["Жасмин", "Троянда"], ["Мускус"]) },
];

// ════════════════════════════════════════════════════════
// LE LABO (~15)
// ════════════════════════════════════════════════════════
const leLabo: SeedFragrance[] = [
  { name: "Santal 33", brand: "Le Labo", concentration: "edp", gender: "unisex", year: 2011, perfumer: "Frank Voelkl", description: "Культовий сандаловий аромат", notes: n(["Кардамон", "Ірис", "Фіалка"], ["Амброксан", "Шкіра", "Австралійський сандал"], ["Кедр", "Пачулі", "Мускус"]) },
  { name: "Rose 31", brand: "Le Labo", concentration: "edp", gender: "unisex", year: 2006, perfumer: "Daphné Bugey", description: "Мужня троянда", notes: n(["Кмин", "Кориця", "Рожевий перець"], ["Роза Centifolia", "Кедр"], ["Ветивер", "Мускус", "Амбра"]) },
  { name: "Bergamote 22", brand: "Le Labo", concentration: "edp", gender: "unisex", year: 2006, perfumer: "Frank Voelkl", description: "Свіжий бергамотний аромат", notes: n(["Бергамот", "Грейпфрут", "Петитгрейн"], ["Ветивер", "Кедр"], ["Мускус", "Амбра"]) },
  { name: "Another 13", brand: "Le Labo", concentration: "edp", gender: "unisex", year: 2010, perfumer: "Frank Voelkl", description: "Абстрактний мускусний аромат", notes: n(["Груша", "Амброксан"], ["Жасмин Самбак", "Мускус"], ["Мох", "Деревні ноти"]) },
  { name: "Thé Noir 29", brand: "Le Labo", concentration: "edp", gender: "unisex", year: 2006, perfumer: "Daphné Bugey", description: "Чайний аромат", notes: n(["Чорний чай", "Бергамот", "Інжир"], ["Кедр", "Ветивер"], ["Мускус", "Тютюн"]) },
  { name: "Tonka 25", brand: "Le Labo", concentration: "edp", gender: "unisex", year: 2008, perfumer: "Daphné Bugey", description: "Солодкий тонка-бобовий аромат", notes: n(["Кардамон", "Центіфолія"], ["Тонка", "Мускус"], ["Кедр", "Ваніль"]) },
  { name: "Iris 39", brand: "Le Labo", concentration: "edp", gender: "unisex", year: 2006, perfumer: "Daphné Bugey", description: "Пудровий ірисовий аромат", notes: n(["Кардамон", "Ангеліка"], ["Ірис", "Мускус"], ["Пачулі", "Ваніль"]) },
  { name: "Noir 29", brand: "Le Labo", concentration: "edp", gender: "unisex", year: 2010, perfumer: "Daphné Bugey", description: "Темний деревний аромат", notes: n(["Інжир", "Бай"], ["Ветивер", "Кедр"], ["Мускус", "Пачулі"]) },
  { name: "Fleur d'Oranger 27", brand: "Le Labo", concentration: "edp", gender: "unisex", year: 2006, perfumer: "Daphné Bugey", description: "Ніжний квітковий аромат", notes: n(["Бергамот", "Петитгрейн"], ["Апельсинова квітка", "Нероли"], ["Мускус", "Ірис"]) },
  { name: "Lys 41", brand: "Le Labo", concentration: "edp", gender: "unisex", year: 2006, perfumer: "Daphné Bugey", description: "Лілійний квітковий аромат", notes: n(["Мандарин", "Лілія"], ["Жасмин", "Тубероза"], ["Мускус", "Ваніль"]) },
  { name: "Baie 19", brand: "Le Labo", concentration: "edp", gender: "unisex", year: 2019, perfumer: "Frank Voelkl", description: "Мінеральний зелений аромат", notes: n(["Ялівець", "Бергамот"], ["Ветивер", "Пачулі"], ["Мускус", "Зелені ноти"]) },
  { name: "Musc 25", brand: "Le Labo", concentration: "edp", gender: "unisex", year: 2006, perfumer: "Daphné Bugey", description: "Чистий мускусний аромат", notes: n(["Амбретте", "Кедр"], ["Мускус", "Ветивер"], ["Сандал", "Амбра"]) },
  { name: "Oud 27", brand: "Le Labo", concentration: "edp", gender: "unisex", year: 2009, perfumer: "Frank Voelkl", description: "Удовий восточний аромат", notes: n(["Шафран", "Рожевий перець"], ["Уд", "Пачулі"], ["Мускус", "Амбра"]) },
  { name: "Patchouli 24", brand: "Le Labo", concentration: "edp", gender: "unisex", year: 2006, perfumer: "Daphné Bugey", description: "Димний пачулівий аромат", notes: n(["Береза", "Стиракс"], ["Пачулі", "Ваніль"], ["Кедр", "Мускус"]) },
  { name: "Vetiver 46", brand: "Le Labo", concentration: "edp", gender: "unisex", year: 2006, perfumer: "Daphné Bugey", description: "Землистий ветиверний аромат", notes: n(["Перець", "Гальбанум"], ["Ветивер", "Кедр"], ["Мускус", "Пачулі"]) },
];

// ════════════════════════════════════════════════════════
// TIZIANA TERENZI (~12)
// ════════════════════════════════════════════════════════
const tizianaTerenzi: SeedFragrance[] = [
  { name: "Kirke", brand: "Tiziana Terenzi", concentration: "parfum", gender: "unisex", year: 2017, perfumer: "Paolo Terenzi", description: "Фруктово-мускусний аромат", notes: n(["Персик", "Груша", "Малина", "Маракуйя"], ["Конвалія", "Жасмин", "Гелітроп"], ["Мускус", "Ваніль", "Амбра"]) },
  { name: "Andromeda", brand: "Tiziana Terenzi", concentration: "parfum", gender: "unisex", year: 2017, perfumer: "Paolo Terenzi", description: "Цитрусово-ванільний аромат", notes: n(["Бергамот", "Мандарин", "Лимон"], ["Жасмин", "Ваніль"], ["Мускус", "Кедр"]) },
  { name: "Cassiopea", brand: "Tiziana Terenzi", concentration: "parfum", gender: "unisex", year: 2017, perfumer: "Paolo Terenzi", description: "Квітково-фруктовий аромат", notes: n(["Апельсинова квітка", "Малина"], ["Жасмин", "Тубероза"], ["Ваніль", "Мускус"]) },
  { name: "Orion", brand: "Tiziana Terenzi", concentration: "parfum", gender: "unisex", year: 2017, perfumer: "Paolo Terenzi", description: "Пряний деревний аромат", notes: n(["Бергамот", "Кардамон"], ["Ірис", "Пачулі"], ["Сандал", "Ваніль"]) },
  { name: "Draco", brand: "Tiziana Terenzi", concentration: "parfum", gender: "unisex", year: 2017, perfumer: "Paolo Terenzi", description: "Шоколадно-удовий аромат", notes: n(["Кардамон", "Бергамот"], ["Уд", "Какао"], ["Ваніль", "Амбра"]) },
  { name: "Alioth", brand: "Tiziana Terenzi", concentration: "parfum", gender: "unisex", year: 2019, perfumer: "Paolo Terenzi", description: "Деревно-амбровий аромат", notes: n(["Лаванда", "Кардамон"], ["Ірис", "Амбра"], ["Кедр", "Мускус"]) },
  { name: "Saiph", brand: "Tiziana Terenzi", concentration: "parfum", gender: "unisex", year: 2017, perfumer: "Paolo Terenzi", description: "Шафраново-удовий аромат", notes: n(["Шафран", "Перець"], ["Уд", "Роза"], ["Амбра", "Мускус"]) },
  { name: "Ecstasy", brand: "Tiziana Terenzi", concentration: "parfum", gender: "unisex", year: 2014, perfumer: "Paolo Terenzi", description: "Східний пряний аромат", notes: n(["Шафран", "Ладан"], ["Роза", "Мирра"], ["Уд", "Ваніль"]) },
  { name: "Al Contrario", brand: "Tiziana Terenzi", concentration: "parfum", gender: "unisex", year: 2015, perfumer: "Paolo Terenzi", description: "Шкіряно-деревний аромат", notes: n(["Бергамот", "Лаванда"], ["Шкіра", "Кедр"], ["Пачулі", "Мускус"]) },
  { name: "Gold Rose Oudh", brand: "Tiziana Terenzi", concentration: "parfum", gender: "unisex", year: 2012, perfumer: "Paolo Terenzi", description: "Рожево-удовий аромат", notes: n(["Шафран", "Мандарин"], ["Роза", "Уд"], ["Мускус", "Амбра"]) },
  { name: "Maremma", brand: "Tiziana Terenzi", concentration: "parfum", gender: "unisex", year: 2016, perfumer: "Paolo Terenzi", description: "Середземноморський деревний аромат", notes: n(["Бергамот", "Кипарис"], ["Лаванда", "Ялівець"], ["Кедр", "Мускус"]) },
  { name: "Foconì", brand: "Tiziana Terenzi", concentration: "parfum", gender: "unisex", year: 2016, perfumer: "Paolo Terenzi", description: "Теплий амбровий аромат", notes: n(["Шафран", "Кориця"], ["Ладан", "Мирра"], ["Амбра", "Бензоїн"]) },
];

// ════════════════════════════════════════════════════════
// ACQUA DI PARMA (~12)
// ════════════════════════════════════════════════════════
const acquaDiParma: SeedFragrance[] = [
  { name: "Colonia", brand: "Acqua di Parma", concentration: "cologne", gender: "unisex", year: 1916, perfumer: "Невідомий", description: "Класичний італійський одеколон", notes: n(["Лимон", "Апельсин", "Бергамот", "Лаванда"], ["Болгарська троянда", "Розмарин", "Вербена"], ["Ветивер", "Сандал", "Пачулі"]) },
  { name: "Colonia Essenza", brand: "Acqua di Parma", concentration: "cologne", gender: "masculine", year: 2010, perfumer: "Jean-Claude Ellena", description: "Сучасна Colonia", notes: n(["Цитрусові", "Петитгрейн"], ["Жасмин", "Троянда"], ["Мускус", "Пачулі", "Ветивер"]) },
  { name: "Colonia Intensa", brand: "Acqua di Parma", concentration: "cologne", gender: "masculine", year: 2007, perfumer: "Bertrand Duchaufour", description: "Інтенсивний деревний одеколон", notes: n(["Бергамот", "Імбир", "Кардамон"], ["Ладан", "Мирра"], ["Шкіра", "Кедр", "Пачулі"]) },
  { name: "Oud", brand: "Acqua di Parma", concentration: "edp", gender: "unisex", year: 2012, perfumer: "Невідомий", description: "Удовий аромат", notes: n(["Цитрусові", "Перець"], ["Уд", "Гаяк"], ["Сандал", "Амбра"]) },
  { name: "Blu Mediterraneo Fico di Amalfi", brand: "Acqua di Parma", concentration: "edt", gender: "unisex", year: 1999, perfumer: "Невідомий", description: "Середземноморський інжирний аромат", notes: n(["Бергамот", "Грейпфрут", "Лимон"], ["Інжир", "Жасмин", "Рожевий перець"], ["Кедр", "Бензоїн"]) },
  { name: "Blu Mediterraneo Arancia di Capri", brand: "Acqua di Parma", concentration: "edt", gender: "unisex", year: 1999, perfumer: "Невідомий", description: "Свіжий апельсиновий аромат", notes: n(["Апельсин", "Мандарин"], ["Кардамон", "Карамель"], ["Мускус", "Амбра"]) },
  { name: "Blu Mediterraneo Mirto di Panarea", brand: "Acqua di Parma", concentration: "edt", gender: "unisex", year: 2008, perfumer: "Невідомий", description: "Островний міртовий аромат", notes: n(["Мирт", "Бергамот", "Базилік"], ["Жасмин", "Троянда"], ["Мускус", "Кедр"]) },
  { name: "Peonia Nobile", brand: "Acqua di Parma", concentration: "edp", gender: "feminine", year: 2016, perfumer: "Невідомий", description: "Елегантний піоновий аромат", notes: n(["Рожевий перець", "Малина"], ["Піон", "Троянда", "Фрезія"], ["Мускус", "Пачулі"]) },
  { name: "Rosa Nobile", brand: "Acqua di Parma", concentration: "edp", gender: "feminine", year: 2014, perfumer: "Невідомий", description: "Елегантний рожевий аромат", notes: n(["Мандарин", "Чорна смородина"], ["Болгарська троянда", "Конвалія"], ["Мускус", "Кедр"]) },
  { name: "Colonia Pura", brand: "Acqua di Parma", concentration: "cologne", gender: "unisex", year: 2017, perfumer: "Невідомий", description: "Свіжий сучасний одеколон", notes: n(["Бергамот", "Нарцис"], ["Жасмин", "Білий мускус"], ["Кедр"]) },
  { name: "Signatures of the Sun Osmanthus", brand: "Acqua di Parma", concentration: "edp", gender: "unisex", year: 2019, perfumer: "Невідомий", description: "Квітково-фруктовий аромат", notes: n(["Лимон", "Персик"], ["Османтус", "Жасмин"], ["Мускус", "Кашемір"]) },
  { name: "Quercia", brand: "Acqua di Parma", concentration: "edp", gender: "unisex", year: 2023, perfumer: "Невідомий", description: "Деревний дубовий аромат", notes: n(["Петитгрейн", "Бергамот"], ["Ветивер", "Мускатна шавлія"], ["Ваніль", "Мускус"]) },
];

// ════════════════════════════════════════════════════════
// JEAN PAUL GAULTIER (~10)
// ════════════════════════════════════════════════════════
const jpgaultier: SeedFragrance[] = [
  { name: "Le Male", brand: "Jean Paul Gaultier", concentration: "edt", gender: "masculine", year: 1995, perfumer: "Francis Kurkdjian", description: "Культовий лавандово-ванільний аромат", notes: n(["М'ята", "Лаванда", "Бергамот", "Кардамон"], ["Кориця", "Кумін", "Апельсинова квітка"], ["Ваніль", "Тонка", "Сандал", "Амбра"]) },
  { name: "Le Male Le Parfum", brand: "Jean Paul Gaultier", concentration: "edp", gender: "masculine", year: 2020, perfumer: "Quentin Bisch", description: "Інтенсивна версія Le Male", notes: n(["Кардамон", "Лаванда", "Ірис"], ["Ваніль", "Дерево"], ["Амбра", "Кашмеран"]) },
  { name: "Ultra Male", brand: "Jean Paul Gaultier", concentration: "edt", gender: "masculine", year: 2015, perfumer: "Francis Kurkdjian", description: "Солодкий груша-ванільний аромат", notes: n(["Груша", "Бергамот", "Лаванда", "М'ята"], ["Шавлія", "Кориця"], ["Ваніль", "Амбра"]) },
  { name: "Le Male Elixir", brand: "Jean Paul Gaultier", concentration: "parfum", gender: "masculine", year: 2023, perfumer: "Quentin Bisch", description: "Ультра-концентрований Le Male", notes: n(["Лаванда", "М'ята"], ["Ваніль", "Тонка"], ["Амбра", "Мед"]) },
  { name: "Scandal Pour Homme", brand: "Jean Paul Gaultier", concentration: "edt", gender: "masculine", year: 2021, perfumer: "Quentin Bisch", description: "Карамельно-деревний аромат", notes: n(["Карамель", "Мандарин"], ["Ветивер", "Тонка"], ["Кедр", "Мускус"]) },
  { name: "Scandal", brand: "Jean Paul Gaultier", concentration: "edp", gender: "feminine", year: 2017, perfumer: "Daphné Bugey", description: "Медово-квітковий аромат", notes: n(["Кров'яний апельсин", "Мандарин"], ["Мед", "Гарденія", "Жасмин"], ["Пачулі", "Карамель"]) },
  { name: "Classique", brand: "Jean Paul Gaultier", concentration: "edt", gender: "feminine", year: 1993, perfumer: "Jacques Cavallier", description: "Класичний жіночий аромат", notes: n(["Троянда", "Зірчастий аніс", "Мандарин"], ["Ірис", "Апельсинова квітка", "Імбир"], ["Ваніль", "Амбра", "Сандал"]) },
  { name: "Classique Essence de Parfum", brand: "Jean Paul Gaultier", concentration: "edp", gender: "feminine", year: 2016, perfumer: "Francis Kurkdjian", description: "Інтенсивна Classique", notes: n(["Апельсинова квітка"], ["Тубероза", "Жасмин"], ["Ваніль", "Амбра"]) },
  { name: "Le Beau Le Parfum", brand: "Jean Paul Gaultier", concentration: "edp", gender: "masculine", year: 2022, perfumer: "Quentin Bisch", description: "Тропічний кокосовий аромат", notes: n(["Кокос", "Бергамот"], ["Тонка", "Амброксан"], ["Сандал", "Ваніль"]) },
  { name: "So Scandal!", brand: "Jean Paul Gaultier", concentration: "edp", gender: "feminine", year: 2020, perfumer: "Fabrice Pellegrin", description: "Фруктово-квітковий аромат", notes: n(["Груша", "Апельсин"], ["Жасмин", "Тубероза"], ["Карамель", "Мускус"]) },
];

// ════════════════════════════════════════════════════════
// HUGO BOSS (~10)
// ════════════════════════════════════════════════════════
const hugoBoss: SeedFragrance[] = [
  { name: "Bottled", brand: "Hugo Boss", concentration: "edt", gender: "masculine", year: 1998, perfumer: "Annick Ménardo", description: "Класичний фруктово-деревний аромат", notes: n(["Яблуко", "Цитрусові", "Слива"], ["Герань", "Кориця", "Гвоздика"], ["Сандал", "Кедр", "Ветивер"]) },
  { name: "Bottled Infinite", brand: "Hugo Boss", concentration: "edp", gender: "masculine", year: 2019, perfumer: "Annick Ménardo", description: "Ароматичний деревний аромат", notes: n(["Яблуко", "Мандарин"], ["Шавлія", "Кориця"], ["Сандал", "Ветивер"]) },
  { name: "Bottled Night", brand: "Hugo Boss", concentration: "edt", gender: "masculine", year: 2010, perfumer: "Nicolas Beaulieu", description: "Нічний деревно-мускусний аромат", notes: n(["Лаванда", "Береза", "Кардамон"], ["Африканська фіалка", "Далберзія"], ["Мускус", "Ветивер"]) },
  { name: "The Scent", brand: "Hugo Boss", concentration: "edt", gender: "masculine", year: 2015, perfumer: "Annick Ménardo", description: "Спокусливий пряний аромат", notes: n(["Імбир", "Мандарин", "Лаванда"], ["Шкіра", "Манінка"], ["Мускус"]) },
  { name: "The Scent Absolute", brand: "Hugo Boss", concentration: "edp", gender: "masculine", year: 2019, perfumer: "Annick Ménardo", description: "Абсолютна версія The Scent", notes: n(["Імбир", "Мандарин"], ["Шкіра", "Олібанум"], ["Ваніль", "Мускус"]) },
  { name: "Hugo", brand: "Hugo Boss", concentration: "edt", gender: "masculine", year: 1995, perfumer: "Richard Herpin", description: "Свіжий зелений аромат", notes: n(["Зелене яблуко", "М'ята", "Лаванда"], ["Шавлія", "Герань", "Базилік"], ["Сандал", "Кедр", "Мох"]) },
  { name: "Alive", brand: "Hugo Boss", concentration: "edp", gender: "feminine", year: 2020, perfumer: "Annick Ménardo", description: "Свіжий жіночий аромат", notes: n(["Яблуко", "Слива"], ["Жасмин Самбак", "Живучка"], ["Кашмеран", "Сандал", "Ваніль"]) },
  { name: "Bottled Elixir", brand: "Hugo Boss", concentration: "parfum", gender: "masculine", year: 2024, perfumer: "Annick Ménardo", description: "Ультра-інтенсивний Bottled", notes: n(["Кардамон", "Яблуко"], ["Ірис", "Ветивер"], ["Кедр", "Амбра"]) },
  { name: "Bottled Parfum", brand: "Hugo Boss", concentration: "parfum", gender: "masculine", year: 2022, perfumer: "Annick Ménardo", description: "Парфумна версія Bottled", notes: n(["Яблуко", "Кориця"], ["Ірис", "Ветивер"], ["Кедр", "Мускус"]) },
  { name: "The Scent Le Parfum", brand: "Hugo Boss", concentration: "parfum", gender: "masculine", year: 2020, perfumer: "Annick Ménardo", description: "Парфумна версія The Scent", notes: n(["Манго", "Імбир"], ["Шкіра", "Олібанум"], ["Мускус", "Ваніль"]) },
];

// ════════════════════════════════════════════════════════
// BURBERRY (~10)
// ════════════════════════════════════════════════════════
const burberry: SeedFragrance[] = [
  { name: "London", brand: "Burberry", concentration: "edp", gender: "feminine", year: 2006, perfumer: "Dominique Ropion", description: "Теплий жіночий аромат", notes: n(["Троянда", "Жимолість", "Мандарин"], ["Жасмин", "Тубероза", "Гвоздика"], ["Пачулі", "Мускус", "Сандал"]) },
  { name: "London for Men", brand: "Burberry", concentration: "edt", gender: "masculine", year: 2006, perfumer: "Antoine Maisondieu", description: "Теплий пряний аромат", notes: n(["Лаванда", "Бергамот", "Кориця"], ["Мимоза", "Шкіра", "Перець"], ["Тютюн", "Дубовий мох", "Мускус"]) },
  { name: "Brit for Him", brand: "Burberry", concentration: "edt", gender: "masculine", year: 2004, perfumer: "Antoine Maisondieu", description: "Британський свіжий аромат", notes: n(["Бергамот", "Мандарин", "Імбир"], ["Кедр", "Мускатний горіх", "Дика троянда"], ["Тонка", "Мускус", "Деревні ноти"]) },
  { name: "Her", brand: "Burberry", concentration: "edp", gender: "feminine", year: 2018, perfumer: "Francis Kurkdjian", description: "Ягідно-квітковий аромат", notes: n(["Чорна смородина", "Малина", "Полуниця"], ["Жасмин", "Фіалка"], ["Мускус", "Амбра", "Кашмеран"]) },
  { name: "Hero", brand: "Burberry", concentration: "edt", gender: "masculine", year: 2021, perfumer: "Aurélien Guichard", description: "Деревно-кедровий аромат", notes: n(["Бергамот", "Чорний перець"], ["Кедр", "Ялівець"], ["Мускус", "Амбра"]) },
  { name: "Mr. Burberry", brand: "Burberry", concentration: "edp", gender: "masculine", year: 2017, perfumer: "Francis Kurkdjian", description: "Теплий пряний аромат", notes: n(["Кардамон", "Мускатний горіх", "Герань"], ["Шавлія", "Береза", "Ром"], ["Бензоїн", "Кедр", "Сандал"]) },
  { name: "Touch for Men", brand: "Burberry", concentration: "edt", gender: "masculine", year: 2000, perfumer: "Jean-Pierre Bethouart", description: "Деревно-ароматичний аромат", notes: n(["Фіалка", "Перець", "М'ята"], ["Мускатний горіх", "Кедр", "Білий перець"], ["Тонка", "Мускус", "Ветивер"]) },
  { name: "Goddess", brand: "Burberry", concentration: "edp", gender: "feminine", year: 2023, perfumer: "Aurélien Guichard", description: "Лавандово-ванільний аромат", notes: n(["Лаванда", "Ваніль"], ["Какао", "Ірис"], ["Мускус", "Кашмеран"]) },
  { name: "Weekend for Men", brand: "Burberry", concentration: "edt", gender: "masculine", year: 1997, perfumer: "Jean-Pierre Bethouart", description: "Свіжий цитрусовий аромат", notes: n(["Лимон", "Мандарин", "Грейпфрут"], ["Ананас", "Дуб", "Бук", "Береза"], ["Мед", "Мускус", "Амбра"]) },
  { name: "My Burberry", brand: "Burberry", concentration: "edp", gender: "feminine", year: 2014, perfumer: "Francis Kurkdjian", description: "Британський квітковий аромат", notes: n(["Зелений цвіт", "Солодкий горошок"], ["Троянда", "Герань", "Фрезія"], ["Пачулі", "Кашмеран"]) },
];

// ════════════════════════════════════════════════════════
// MEMO PARIS (~8)
// ════════════════════════════════════════════════════════
const memo: SeedFragrance[] = [
  { name: "African Leather", brand: "Memo Paris", concentration: "edp", gender: "unisex", year: 2016, perfumer: "Fabrice Pellegrin", description: "Шкіряно-квітковий аромат", notes: n(["Бергамот", "Кмин"], ["Герань", "Шкіра", "Сафронель"], ["Ветивер", "Пачулі"]) },
  { name: "Marfa", brand: "Memo Paris", concentration: "edp", gender: "unisex", year: 2013, perfumer: "Aliénor Massenet", description: "Пустельний шкіряний аромат", notes: n(["Бергамот", "Кмин"], ["Троянда", "Шкіра", "Олібанум"], ["Ваніль", "Кедр"]) },
  { name: "Winter Palace", brand: "Memo Paris", concentration: "edp", gender: "unisex", year: 2017, perfumer: "Quentin Bisch", description: "Зимовий пряний аромат", notes: n(["Бергамот", "Кориця"], ["Троянда", "Ладан"], ["Ваніль", "Бензоїн"]) },
  { name: "Italian Leather", brand: "Memo Paris", concentration: "edp", gender: "unisex", year: 2014, perfumer: "Fabrice Pellegrin", description: "Елегантний шкіряний аромат", notes: n(["Бергамот", "Перець"], ["Шкіра", "Ірис"], ["Сандал", "Мускус"]) },
  { name: "French Leather", brand: "Memo Paris", concentration: "edp", gender: "unisex", year: 2014, perfumer: "Aliénor Massenet", description: "Квітково-шкіряний аромат", notes: n(["Мандарин", "Бергамот"], ["Троянда", "Шкіра"], ["Пачулі", "Ваніль"]) },
  { name: "Sintra", brand: "Memo Paris", concentration: "edp", gender: "unisex", year: 2017, perfumer: "Aliénor Massenet", description: "Тропічний квітковий аромат", notes: n(["Лимон", "Бергамот"], ["Тубероза", "Жасмин", "Інжир"], ["Сандал", "Мускус"]) },
  { name: "Kedu", brand: "Memo Paris", concentration: "edp", gender: "unisex", year: 2016, perfumer: "Aliénor Massenet", description: "Зелений ветиверний аромат", notes: n(["Бергамот", "Мандарин"], ["Ветивер", "Рожевий перець"], ["Мускус", "Амбра"]) },
  { name: "Ilha do Mel", brand: "Memo Paris", concentration: "edp", gender: "unisex", year: 2018, perfumer: "Quentin Bisch", description: "Медово-тропічний аромат", notes: n(["Мед", "Ананас", "Бергамот"], ["Жасмин", "Тубероза"], ["Сандал", "Ваніль"]) },
];

// ════════════════════════════════════════════════════════
// CAROLINA HERRERA (~10)
// ════════════════════════════════════════════════════════
const carolinaHerrera: SeedFragrance[] = [
  { name: "Bad Boy", brand: "Carolina Herrera", concentration: "edt", gender: "masculine", year: 2019, perfumer: "Louise Turner", description: "Пряний електричний аромат", notes: n(["Чорний і білий перець", "Бергамот"], ["Шавлія", "Кедр"], ["Тонка", "Какао", "Амбра"]) },
  { name: "Bad Boy Le Parfum", brand: "Carolina Herrera", concentration: "edp", gender: "masculine", year: 2021, perfumer: "Louise Turner", description: "Інтенсивний Bad Boy", notes: n(["Зелений кардамон", "Білий перець"], ["Ірис", "Шавлія"], ["Тонка", "Кедр"]) },
  { name: "212 VIP", brand: "Carolina Herrera", concentration: "edt", gender: "masculine", year: 2011, perfumer: "Emilie Coppermann", description: "Коктейльний свіжий аромат", notes: n(["Маракуйя", "Ківі", "Лайм"], ["Імбир", "М'ята", "Перець"], ["Мускус", "Амбра"]) },
  { name: "Good Girl", brand: "Carolina Herrera", concentration: "edp", gender: "feminine", year: 2016, perfumer: "Louise Turner", description: "Подвійний жіночий аромат", notes: n(["Мигдаль", "Кава", "Бергамот"], ["Тубероза", "Жасмин Самбак", "Троянда"], ["Тонка", "Какао", "Пралін"]) },
  { name: "Good Girl Supreme", brand: "Carolina Herrera", concentration: "edp", gender: "feminine", year: 2020, perfumer: "Louise Turner", description: "Ягідна Good Girl", notes: n(["Малина", "Чорна смородина", "Бергамот"], ["Тубероза", "Єгипетський жасмин"], ["Ваніль", "Тонка"]) },
  { name: "CH", brand: "Carolina Herrera", concentration: "edt", gender: "feminine", year: 2007, perfumer: "Olivier Polge", description: "Чуттєвий квітково-шкіряний аромат", notes: n(["Бергамот", "Грейпфрут", "Лимон"], ["Троянда", "Жасмин", "Шкіра"], ["Сандал", "Мускус", "Пачулі"]) },
  { name: "CH Men", brand: "Carolina Herrera", concentration: "edt", gender: "masculine", year: 2009, perfumer: "Olivier Polge", description: "Елегантний шкіряний аромат", notes: n(["Бергамот", "Грейпфрут"], ["Шкіра", "Віскі", "Шавлія"], ["Сандал", "Замша"]) },
  { name: "CH Men Privé", brand: "Carolina Herrera", concentration: "edp", gender: "masculine", year: 2015, perfumer: "Olivier Polge", description: "Вечірній шкіряний аромат", notes: n(["Грейпфрут", "Лаванда"], ["Шкіра", "Ром"], ["Тонка", "Бензоїн"]) },
  { name: "212 Heroes", brand: "Carolina Herrera", concentration: "edt", gender: "masculine", year: 2021, perfumer: "Louise Turner", description: "Свіжий м'ятний аромат", notes: n(["М'ята", "Бергамот"], ["Шавлія", "Мускатний горіх"], ["Мускус", "Деревні ноти"]) },
  { name: "Very Good Girl", brand: "Carolina Herrera", concentration: "edp", gender: "feminine", year: 2021, perfumer: "Louise Turner", description: "Літчієво-рожевий аромат", notes: n(["Літчі", "Рожевий перець"], ["Троянда", "Жасмин"], ["Ваніль", "Ветивер"]) },
];

// ════════════════════════════════════════════════════════
// MUGLER (~10)
// ════════════════════════════════════════════════════════
const mugler: SeedFragrance[] = [
  { name: "Angel", brand: "Mugler", concentration: "edp", gender: "feminine", year: 1992, perfumer: "Olivier Cresp", description: "Революційний гурманський аромат", notes: n(["Бергамот", "Кокос", "Маракуйя", "Касис"], ["Мед", "Карамель", "Абрикос"], ["Пачулі", "Ваніль", "Шоколад"]) },
  { name: "Alien", brand: "Mugler", concentration: "edp", gender: "feminine", year: 2005, perfumer: "Dominique Ropion", description: "Загадковий деревно-квітковий аромат", notes: n(["Жасмин Самбак"], ["Кашмеранове дерево"], ["Білий амбер"]) },
  { name: "A*Men", brand: "Mugler", concentration: "edt", gender: "masculine", year: 1996, perfumer: "Jacques Huclier", description: "Кавово-шоколадний аромат", notes: n(["М'ята", "Лаванда", "Бергамот"], ["Кава", "Какао"], ["Ваніль", "Пачулі", "Карамель"]) },
  { name: "A*Men Pure Havane", brand: "Mugler", concentration: "edt", gender: "masculine", year: 2011, perfumer: "Jacques Huclier", description: "Тютюново-медовий аромат", notes: n(["Мед", "Ваніль"], ["Тютюн", "Какао"], ["Пачулі", "Кумарін"]) },
  { name: "Angel Nova", brand: "Mugler", concentration: "edp", gender: "feminine", year: 2020, perfumer: "Quentin Bisch", description: "Малинова версія Angel", notes: n(["Малина", "Троянда", "Літчі"], ["Рожевий перець", "Троянда Дамаск"], ["Акіголія", "Бензоїн"]) },
  { name: "Alien Goddess", brand: "Mugler", concentration: "edp", gender: "feminine", year: 2021, perfumer: "Nathalie Lorson", description: "Квітково-ванільний аромат", notes: n(["Бергамот", "Кокос"], ["Жасмин", "Ваніль"], ["Кашмеран", "Мускус"]) },
  { name: "Aura", brand: "Mugler", concentration: "edp", gender: "feminine", year: 2017, perfumer: "Amandine Clerc-Marie", description: "Зелений анімалістичний аромат", notes: n(["Зелений аромат", "Ревінь"], ["Тигрова лілія", "Апельсинова квітка"], ["Ваніль", "Дерево", "Анімальні ноти"]) },
  { name: "A*Men Kryptomint", brand: "Mugler", concentration: "edt", gender: "masculine", year: 2020, perfumer: "Quentin Bisch", description: "М'ятно-пряний аромат", notes: n(["М'ята", "Перець"], ["Карі", "Пачулі"], ["Кумарін", "Мускус"]) },
  { name: "Come Together", brand: "Mugler", concentration: "edt", gender: "unisex", year: 2023, perfumer: "Quentin Bisch", description: "Імбирно-деревний аромат", notes: n(["Імбир", "Бергамот"], ["Нероли", "Жасмин"], ["Сандал", "Мускус"]) },
  { name: "Cologne", brand: "Mugler", concentration: "edt", gender: "unisex", year: 2001, perfumer: "Alberto Morillas", description: "Чистий свіжий аромат", notes: n(["Нероли", "Петитгрейн"], ["Апельсинова квітка", "Мускус"], ["Ветивер"]) },
];

// ════════════════════════════════════════════════════════
// NARCISO RODRIGUEZ (~10)
// ════════════════════════════════════════════════════════
const narcisoRodriguez: SeedFragrance[] = [
  { name: "For Him", brand: "Narciso Rodriguez", concentration: "edp", gender: "masculine", year: 2007, perfumer: "Christine Nagel", description: "Мускусний деревний аромат", notes: n(["Мускатний горіх", "Кардамон"], ["Мускус", "Фіалка"], ["Ветивер", "Амбра"]) },
  { name: "For Him Bleu Noir", brand: "Narciso Rodriguez", concentration: "edp", gender: "masculine", year: 2018, perfumer: "Olivier Polge", description: "Мускусно-деревний аромат", notes: n(["Кардамон", "Мускатний горіх"], ["Мускус", "Ебонове дерево"], ["Ветивер", "Кедр"]) },
  { name: "For Her", brand: "Narciso Rodriguez", concentration: "edp", gender: "feminine", year: 2006, perfumer: "Christine Nagel", description: "Культовий мускусний аромат", notes: n(["Рожевий перець", "Персик"], ["Мускус", "Амбра", "Османтус"], ["Ветивер", "Пачулі"]) },
  { name: "Narciso", brand: "Narciso Rodriguez", concentration: "edp", gender: "feminine", year: 2014, perfumer: "Aurelien Guichard", description: "Елегантний мускусний аромат", notes: n(["Болгарська троянда", "Ірис"], ["Мускус", "Кедр"], ["Ветивер", "Амбра"]) },
  { name: "Narciso Rouge", brand: "Narciso Rodriguez", concentration: "edp", gender: "feminine", year: 2018, perfumer: "Aurelien Guichard", description: "Чуттєвий рожевий аромат", notes: n(["Ірис", "Роза"], ["Мускус", "Болгарська роза"], ["Кедр", "Амбра"]) },
  { name: "For Her Musc Noir", brand: "Narciso Rodriguez", concentration: "edp", gender: "feminine", year: 2021, perfumer: "Aurelien Guichard", description: "Темний мускусний аромат", notes: n(["Рожевий перець", "Слива"], ["Мускус", "Жасмин"], ["Кедр", "Кашмеран"]) },
  { name: "For Him Eau de Toilette", brand: "Narciso Rodriguez", concentration: "edt", gender: "masculine", year: 2007, perfumer: "Christine Nagel", description: "Легший мускусний аромат", notes: n(["Лаванда", "Бергамот"], ["Мускус", "Фіалка"], ["Ветивер", "Амбра"]) },
  { name: "Pure Musc", brand: "Narciso Rodriguez", concentration: "edp", gender: "feminine", year: 2019, perfumer: "Aurelien Guichard", description: "Чистий мускусний аромат", notes: n(["Бергамот", "Апельсинова квітка"], ["Мускус", "Жасмин", "Кашемір"], ["Пачулі", "Амбра"]) },
  { name: "All of Me", brand: "Narciso Rodriguez", concentration: "edp", gender: "feminine", year: 2023, perfumer: "Aurelien Guichard", description: "Квітково-мускусний аромат", notes: n(["Мандарин", "Бергамот"], ["Жасмин", "Мускус"], ["Кедр", "Амбра"]) },
  { name: "For Him Forever", brand: "Narciso Rodriguez", concentration: "edp", gender: "masculine", year: 2024, perfumer: "Christine Nagel", description: "Деревно-мускусний аромат", notes: n(["Бергамот", "Кардамон"], ["Ладан", "Мускус"], ["Ветивер", "Кедр"]) },
];

// ════════════════════════════════════════════════════════
// PENHALIGON'S (~10)
// ════════════════════════════════════════════════════════
const penhaligons: SeedFragrance[] = [
  { name: "Halfeti", brand: "Penhaligon's", concentration: "edp", gender: "unisex", year: 2015, perfumer: "Christian Provenzano", description: "Темний трояндово-удовий аромат", notes: n(["Бергамот", "Грейпфрут", "Зелені ноти"], ["Троянда", "Жасмин", "Лаванда"], ["Уд", "Сандал", "Амбра"]) },
  { name: "Halfeti Leather", brand: "Penhaligon's", concentration: "edp", gender: "unisex", year: 2021, perfumer: "Alberto Morillas", description: "Шкіряний Halfeti", notes: n(["Рожевий перець", "Бергамот"], ["Шкіра", "Троянда"], ["Уд", "Ваніль"]) },
  { name: "Juniper Sling", brand: "Penhaligon's", concentration: "edt", gender: "unisex", year: 2011, perfumer: "Olivier Cresp", description: "Коктейльний ялівцевий аромат", notes: n(["Ялівець", "Кардамон", "Чорний перець"], ["Ангеліка", "Ірис"], ["Шкіра", "Кедр"]) },
  { name: "Endymion", brand: "Penhaligon's", concentration: "edp", gender: "masculine", year: 2003, perfumer: "Bertrand Duchaufour", description: "Кавово-лавандовий аромат", notes: n(["Лаванда", "Бергамот", "Кава"], ["Шавлія", "Герань", "Ладан"], ["Мускус", "Кедр"]) },
  { name: "Sartorial", brand: "Penhaligon's", concentration: "edt", gender: "masculine", year: 2010, perfumer: "Bertrand Duchaufour", description: "Елегантний шкіряний аромат", notes: n(["Віск", "Мед", "Бергамот"], ["Фіалка", "Шкіра", "Шавлія"], ["Тік", "Дубовий мох"]) },
  { name: "Blenheim Bouquet", brand: "Penhaligon's", concentration: "edt", gender: "masculine", year: 1902, perfumer: "William Penhaligon", description: "Класичний цитрусовий аромат", notes: n(["Лимон", "Лайм", "Лаванда"], ["Чорний перець", "Мускатний горіх"], ["Сосна", "Мускус"]) },
  { name: "The Tragedy of Lord George", brand: "Penhaligon's", concentration: "edp", gender: "masculine", year: 2016, perfumer: "Alberto Morillas", description: "Бренді-ладанний аромат", notes: n(["Бренді", "Полин"], ["Ладан", "Мирра", "Троянда"], ["Амбра", "Пачулі"]) },
  { name: "The Favourite", brand: "Penhaligon's", concentration: "edp", gender: "feminine", year: 2019, perfumer: "Fabrice Pellegrin", description: "Димний квітковий аромат", notes: n(["Троянда", "Бергамот"], ["Тубероза", "Ладан"], ["Амбра", "Мускус"]) },
  { name: "Luna", brand: "Penhaligon's", concentration: "edt", gender: "feminine", year: 2019, perfumer: "Daphné Bugey", description: "Лимонний легкий аромат", notes: n(["Лимон", "Бергамот"], ["Жасмин", "Троянда"], ["Мускус", "Кедр"]) },
  { name: "Empressa", brand: "Penhaligon's", concentration: "edp", gender: "feminine", year: 2017, perfumer: "Alberto Morillas", description: "Рожево-удовий аромат", notes: n(["Мандарин", "Рожевий перець"], ["Троянда", "Уд"], ["Амбра", "Мускус"]) },
];

// ════════════════════════════════════════════════════════
// MAISON MARGIELA REPLICA (~10)
// ════════════════════════════════════════════════════════
const margiela: SeedFragrance[] = [
  { name: "Replica Jazz Club", brand: "Maison Margiela", concentration: "edt", gender: "masculine", year: 2013, perfumer: "Jacques Cavallier", description: "Тютюново-коктейльний аромат", notes: n(["Рожевий перець", "Лимон", "Нероли"], ["Ром", "Тютюн", "Шавлія"], ["Ветивер", "Тонка", "Стиракс"]) },
  { name: "Replica By the Fireplace", brand: "Maison Margiela", concentration: "edt", gender: "unisex", year: 2015, perfumer: "Marie Salamagne", description: "Димний камінний аромат", notes: n(["Гвоздика", "Рожевий перець", "Каштан"], ["Гваяк", "Ваніль"], ["Перу бальзам", "Кашмеран"]) },
  { name: "Replica Lazy Sunday Morning", brand: "Maison Margiela", concentration: "edt", gender: "unisex", year: 2012, perfumer: "Jacques Cavallier", description: "Чистий мускусний аромат", notes: n(["Груша", "Конвалія", "Альдегіди"], ["Ірис", "Троянда"], ["Білий мускус"]) },
  { name: "Replica Coffee Break", brand: "Maison Margiela", concentration: "edt", gender: "unisex", year: 2018, perfumer: "Marie Salamagne", description: "Кавовий теплий аромат", notes: n(["Кава", "Лаванда", "Перець"], ["Молоко", "Ваніль"], ["Мускус", "Кедр"]) },
  { name: "Replica Under the Lemon Trees", brand: "Maison Margiela", concentration: "edt", gender: "unisex", year: 2021, perfumer: "Jacques Cavallier", description: "Свіжий цитрусовий аромат", notes: n(["Лимон", "Зелені ноти"], ["Чебрець", "Нероли"], ["Мускус", "Кедр"]) },
  { name: "Replica Whispers in the Library", brand: "Maison Margiela", concentration: "edt", gender: "unisex", year: 2019, perfumer: "Marie Salamagne", description: "Бібліотечний деревний аромат", notes: n(["Перець", "Імбир"], ["Ваніль", "Кедр"], ["Ветивер", "Бензоїн"]) },
  { name: "Replica Beach Walk", brand: "Maison Margiela", concentration: "edt", gender: "feminine", year: 2012, perfumer: "Jacques Cavallier", description: "Пляжний кокосовий аромат", notes: n(["Бергамот", "Лимон", "Рожевий перець"], ["Кокос", "Гелітроп", "Іланг-іланг"], ["Мускус", "Кедр"]) },
  { name: "Replica Bubble Bath", brand: "Maison Margiela", concentration: "edt", gender: "unisex", year: 2020, perfumer: "Jacques Cavallier", description: "Мильний чистий аромат", notes: n(["Мило", "Лаванда", "Рожевий перець"], ["Жасмин", "Троянда"], ["Мускус", "Кокос"]) },
  { name: "Replica Autumn Vibes", brand: "Maison Margiela", concentration: "edt", gender: "unisex", year: 2021, perfumer: "Marie Salamagne", description: "Осінній деревний аромат", notes: n(["Кардамон", "Рожевий перець"], ["Ялівець", "Деревні ноти"], ["Мускус", "Кашмеран"]) },
  { name: "Replica Springtime in a Park", brand: "Maison Margiela", concentration: "edt", gender: "unisex", year: 2014, perfumer: "Marie Salamagne", description: "Весняний свіжий аромат", notes: n(["Груша", "Конвалія"], ["Троянда", "Зелені ноти"], ["Мускус"]) },
];

// ════════════════════════════════════════════════════════
// GUCCI (~15)
// ════════════════════════════════════════════════════════
const gucci: SeedFragrance[] = [
  { name: "Guilty Pour Homme", brand: "Gucci", concentration: "edp", gender: "masculine", year: 2020, perfumer: "Alberto Morillas", description: "Пряно-деревний аромат", notes: n(["Лаванда", "Лимон", "Бергамот"], ["Апельсинова квітка", "Рожевий перець"], ["Кедр", "Пачулі"]) },
  { name: "Guilty Pour Homme Absolute", brand: "Gucci", concentration: "edp", gender: "masculine", year: 2018, perfumer: "Alberto Morillas", description: "Деревно-шкіряний аромат", notes: n(["Нероли", "Кипарис"], ["Ветивер", "Шкіра"], ["Пачулі", "Голдвуд"]) },
  { name: "Bloom", brand: "Gucci", concentration: "edp", gender: "feminine", year: 2017, perfumer: "Alberto Morillas", description: "Квітковий жіночий аромат", notes: n(["Троянда", "Тубероза", "Жасмин Самбак"], ["Рангунський повзунець"], ["Мускус"]) },
  { name: "Flora Gorgeous Gardenia", brand: "Gucci", concentration: "edp", gender: "feminine", year: 2021, perfumer: "Alberto Morillas", description: "Свіжий гарденійний аромат", notes: n(["Груша", "Мандарин"], ["Гарденія", "Жасмин"], ["Мускус", "Сандал"]) },
  { name: "Guilty", brand: "Gucci", concentration: "edp", gender: "feminine", year: 2019, perfumer: "Alberto Morillas", description: "Фруктово-квітковий аромат", notes: n(["Мандарин", "Рожевий перець"], ["Бузок", "Герань"], ["Пачулі", "Амбра"]) },
  { name: "Pour Homme II", brand: "Gucci", concentration: "edt", gender: "masculine", year: 2007, perfumer: "Celine Roux", description: "Чайно-деревний аромат", notes: n(["Бергамот", "Зелений чай", "Фіалка"], ["Кориця", "Мускатний горіх"], ["Тютюн", "Амбра"]) },
  { name: "Made to Measure", brand: "Gucci", concentration: "edt", gender: "masculine", year: 2013, perfumer: "Nicolas Beaulieu", description: "Елегантний деревний аромат", notes: n(["Бергамот", "Лаванда", "Аніс"], ["Жасмин", "Апельсинова квітка"], ["Пачулі", "Шкіра"]) },
  { name: "Intense Oud", brand: "Gucci", concentration: "edp", gender: "unisex", year: 2016, perfumer: "Alberto Morillas", description: "Інтенсивний удовий аромат", notes: n(["Рожевий перець", "Ладан"], ["Уд", "Роза", "Амбра"], ["Шкіра", "Пачулі"]) },
  { name: "Mémoire d'une Odeur", brand: "Gucci", concentration: "edp", gender: "unisex", year: 2019, perfumer: "Alberto Morillas", description: "Мінеральний мускусний аромат", notes: n(["Ромашка", "Мускус"], ["Жасмин Самбак", "Гіркий мигдаль"], ["Кедр", "Сандал"]) },
  { name: "Bloom Ambrosia di Fiori", brand: "Gucci", concentration: "edp", gender: "feminine", year: 2019, perfumer: "Alberto Morillas", description: "Інтенсивна версія Bloom", notes: n(["Тубероза", "Жасмин"], ["Дамаська роза", "Ладан"], ["Мускус", "Амбра"]) },
  { name: "The Alchemist's Garden A Song for the Rose", brand: "Gucci", concentration: "edp", gender: "unisex", year: 2019, perfumer: "Alberto Morillas", description: "Розкішний трояндовий аромат", notes: n(["Болгарська роза", "Мускус"], ["Роза Дамаск", "Турецька роза"], ["Сандал", "Амбра"]) },
  { name: "Guilty Elixir", brand: "Gucci", concentration: "parfum", gender: "masculine", year: 2024, perfumer: "Alberto Morillas", description: "Найнасиченіший Guilty", notes: n(["Лаванда", "Бергамот"], ["Кориця", "Уд"], ["Ваніль", "Пачулі"]) },
  { name: "Pour Homme", brand: "Gucci", concentration: "edt", gender: "masculine", year: 2003, perfumer: "Tom Ford", description: "Класичний чоловічий аромат", notes: n(["Зелений чай", "Бергамот", "Кипарис"], ["Табак", "Амбра"], ["Пачулі", "Шкіра"]) },
  { name: "Flora Gorgeous Jasmine", brand: "Gucci", concentration: "edp", gender: "feminine", year: 2022, perfumer: "Alberto Morillas", description: "Жасминовий квітковий аромат", notes: n(["Мандарин", "Магнолія"], ["Жасмин Самбак", "Грандифлорум"], ["Сандал", "Бензоїн"]) },
  { name: "Rush", brand: "Gucci", concentration: "edt", gender: "feminine", year: 1999, perfumer: "Michel Almairac", description: "Чуттєвий квітковий аромат", notes: n(["Фрезія", "Мандарин", "Персик"], ["Кориця", "Жасмин", "Конвалія"], ["Ветивер", "Пачулі", "Ваніль"]) },
];

// ════════════════════════════════════════════════════════
// AZZARO (~10)
// ════════════════════════════════════════════════════════
const azzaro: SeedFragrance[] = [
  { name: "The Most Wanted", brand: "Azzaro", concentration: "edp", gender: "masculine", year: 2021, perfumer: "Michel Girard", description: "Солодкий пряний аромат", notes: n(["Кардамон", "Імбир"], ["Тірамісу", "Ірис"], ["Тонка", "Ваніль"]) },
  { name: "Wanted", brand: "Azzaro", concentration: "edt", gender: "masculine", year: 2016, perfumer: "Fabrice Pellegrin", description: "Свіжий пряний аромат", notes: n(["Лимон", "Імбир", "М'ята"], ["Ялівець", "Кардамон", "Тонка"], ["Ветивер", "Кедр"]) },
  { name: "Wanted by Night", brand: "Azzaro", concentration: "edp", gender: "masculine", year: 2018, perfumer: "Fabrice Pellegrin", description: "Нічний пряний аромат", notes: n(["Кориця", "Кардамон", "Мандарин"], ["Кедр", "Інжир"], ["Тонка", "Кедр", "Ветивер"]) },
  { name: "Chrome", brand: "Azzaro", concentration: "edt", gender: "masculine", year: 1996, perfumer: "Gérard Haury", description: "Свіжий цитрусовий аромат", notes: n(["Бергамот", "Лимон", "Нероли", "Ананас", "Розмарин"], ["Кориця", "Ялівець", "Конвалія"], ["Мускус", "Кедр", "Тонка"]) },
  { name: "Chrome Extreme", brand: "Azzaro", concentration: "edp", gender: "masculine", year: 2020, perfumer: "Quentin Bisch", description: "Інтенсивний Chrome", notes: n(["Бергамот", "Яблуко"], ["Кориця", "Кардамон"], ["Амбра", "Мускус"]) },
  { name: "Pour Homme", brand: "Azzaro", concentration: "edt", gender: "masculine", year: 1978, perfumer: "Gérard Anthony", description: "Класичний фужерний аромат", notes: n(["Базилік", "Полин", "Анісове насіння"], ["Герань", "Ірис", "Ветивер"], ["Дубовий мох", "Мускус"]) },
  { name: "Chrome Legend", brand: "Azzaro", concentration: "edt", gender: "masculine", year: 2007, perfumer: "Jacques Huclier", description: "Свіжий зелений Chrome", notes: n(["Зелений чай", "Яблуко", "Шавлія"], ["Лаванда", "М'ята"], ["Сандал", "Мускус"]) },
  { name: "Chrome Aqua", brand: "Azzaro", concentration: "edt", gender: "masculine", year: 2019, perfumer: "Quentin Bisch", description: "Акватичний Chrome", notes: n(["Зелене яблуко", "Мускатний горіх"], ["Акватичні ноти", "Ялівець"], ["Мускус", "Амбра"]) },
  { name: "The Most Wanted Parfum", brand: "Azzaro", concentration: "parfum", gender: "masculine", year: 2023, perfumer: "Michel Girard", description: "Ультра-спокусливий аромат", notes: n(["Кардамон", "Лаванда"], ["Ваніль", "Тонка"], ["Амбра", "Мускус"]) },
  { name: "Twin for Men", brand: "Azzaro", concentration: "edt", gender: "masculine", year: 2005, perfumer: "Nathalie Lorson", description: "Свіжий цитрусовий аромат", notes: n(["Бергамот", "Яблуко"], ["Базилік", "Кедр"], ["Мускус"]) },
];

// ════════════════════════════════════════════════════════
// EXTRA NICHE (~10)
// ════════════════════════════════════════════════════════
const extraNiche: SeedFragrance[] = [
  { name: "Black Afghan", brand: "Nasomatto", concentration: "parfum", gender: "unisex", year: 2009, perfumer: "Alessandro Gualtieri", description: "Гашишево-димний аромат", notes: n(["Гашиш", "Кава"], ["Уд", "Ладан"], ["Ваніль", "Деревні ноти"]) },
  { name: "Pardon", brand: "Nasomatto", concentration: "parfum", gender: "masculine", year: 2008, perfumer: "Alessandro Gualtieri", description: "Шоколадно-удовий аромат", notes: n(["Шоколад", "Ром"], ["Уд", "Шкіра"], ["Ваніль", "Тютюн"]) },
  { name: "Aventus", brand: "Lattafa", concentration: "edp", gender: "masculine", year: 2019, perfumer: "Невідомий", description: "Арабський фруктовий аромат", notes: n(["Ананас", "Бергамот"], ["Береза", "Жасмин"], ["Мускус", "Ваніль"]) },
  { name: "Not a Perfume", brand: "Juliette Has a Gun", concentration: "edp", gender: "feminine", year: 2010, perfumer: "Francis Kurkdjian", description: "Мінімалістичний мускусний аромат", notes: n(["Амброксан"], ["Амброксан"], ["Амброксан"]) },
  { name: "Spirituelle", brand: "Parfums MDCI", concentration: "edp", gender: "unisex", year: 2019, perfumer: "Bertrand Duchaufour", description: "Ладано-смоляний аромат", notes: n(["Ладан", "Бергамот"], ["Мирра", "Олібанум"], ["Амбра", "Мускус"]) },
  { name: "Oud for Happiness", brand: "Initio", concentration: "edp", gender: "unisex", year: 2022, perfumer: "Alberto Morillas", description: "Позитивний удовий аромат", notes: n(["Мускатний горіх", "Шафран"], ["Уд", "Олібанум"], ["Мускус", "Ваніль"]) },
  { name: "Ani", brand: "Nishane", concentration: "edp", gender: "unisex", year: 2019, perfumer: "Jorge Lee", description: "Ванільно-кардамоновий аромат з EDPа", notes: n(["Бергамот", "Кардамон"], ["Корениця", "Жасмін"], ["Ваніль", "Бензоїн"]) },
  { name: "Tobacco Honey", brand: "Mancera", concentration: "edp", gender: "unisex", year: 2016, perfumer: "Pierre Montale", description: "Медово-тютюновий аромат", notes: n(["Мед", "Тютюн"], ["Ваніль", "Кориця"], ["Пачулі", "Мускус"]) },
  { name: "Dark Lord", brand: "Kilian", concentration: "edp", gender: "masculine", year: 2019, perfumer: "Sidonie Lancesseur", description: "Темний пряний аромат", notes: n(["Перець", "Кмин"], ["Ветивер", "Пачулі"], ["Кедр", "Мускус"]) },
  { name: "1969", brand: "Histoires de Parfums", concentration: "edp", gender: "feminine", year: 2009, perfumer: "Gérald Ghislain", description: "Шоколадно-фруктовий аромат", notes: n(["Шоколад", "Маракуйя"], ["Пачулі", "Мускус"], ["Ваніль"]) },
];

// ════════════════════════════════════════════════════════
// COMBINED EXPORT
// ════════════════════════════════════════════════════════
export function getSeedData(): SeedFragrance[] {
  return [
    ...dior,
    ...chanel,
    ...tomFord,
    ...creed,
    ...pdm,
    ...mfk,
    ...versace,
    ...ysl,
    ...armani,
    ...amouage,
    ...prada,
    ...guerlain,
    ...hermes,
    ...xerjoff,
    ...nishane,
    ...initio,
    ...byredo,
    ...kilian,
    ...montale,
    ...mancera,
    ...dolceGabbana,
    ...givenchy,
    ...valentino,
    ...leLabo,
    ...tizianaTerenzi,
    ...acquaDiParma,
    ...jpgaultier,
    ...hugoBoss,
    ...burberry,
    ...memo,
    ...carolinaHerrera,
    ...mugler,
    ...narcisoRodriguez,
    ...penhaligons,
    ...margiela,
    ...gucci,
    ...azzaro,
    ...extraNiche,
  ];
}
