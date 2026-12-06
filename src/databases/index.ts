import type { Variant } from "../types";
export const variants: Variant[] = [
  {
    id: 1,
    name: "Библиотека",
    description:
      "Каталог книг, авторы, читатели и история выдач. Одна книга имеет одного автора; одна выдача связывает книгу и читателя.",
    tables: ["authors", "books", "readers", "loans"],
    labels: ["Авторы", "Книги", "Читатели", "Выдачи"],
  },
  {
    id: 2,
    name: "Интернет-магазин",
    description:
      "Категории товаров, каталог, покупатели и заказы. Для учебной модели один заказ содержит один товар; quantity хранит количество.",
    tables: ["categories", "products", "customers", "orders"],
    labels: ["Категории", "Товары", "Покупатели", "Заказы"],
  },
  {
    id: 3,
    name: "Автосервис",
    description:
      "Клиенты, их автомобили, услуги и обращения. Каждое обращение относится к автомобилю и одной услуге.",
    tables: ["clients", "cars", "services", "jobs"],
    labels: ["Клиенты", "Автомобили", "Услуги", "Обращения"],
  },
  {
    id: 4,
    name: "Гостиница",
    description:
      "Категории номеров, номера, гости и бронирования. Каждое бронирование связывает гостя с номером.",
    tables: ["room_types", "rooms", "guests", "bookings"],
    labels: ["Категории номеров", "Номера", "Гости", "Бронирования"],
  },
  {
    id: 5,
    name: "Туристическое агентство",
    description:
      "Направления, туры, туристы и бронирования. Один тур относится к одному направлению.",
    tables: ["destinations", "tours", "tourists", "reservations"],
    labels: ["Направления", "Туры", "Туристы", "Бронирования"],
  },
  {
    id: 6,
    name: "Спортивный комплекс",
    description:
      "Тренеры, абонементы, клиенты и посещения. Абонемент закреплён за тренером, посещение связывает клиента и абонемент.",
    tables: ["trainers", "memberships", "members", "visits"],
    labels: ["Тренеры", "Абонементы", "Клиенты", "Посещения"],
  },
];
const names = [
  ["Ирина Лесная", "Алексей Север", "Мария Речная", "Павел Луговой"],
  ["Литература", "Техника", "Искусство", "Наука"],
  ["Клиент Альфа", "Клиент Бета", "Клиент Гамма", "Клиент Дельта"],
  ["Стандарт", "Комфорт", "Люкс", "Студия"],
  ["Карелия", "Алтай", "Кавказ", "Байкал"],
  ["Тренер Альфа", "Тренер Бета", "Тренер Гамма", "Тренер Дельта"],
];
const items = [
  [
    "Тихий берег",
    "Мир алгоритмов",
    "Лесные истории",
    "Основы SQL",
    "Небо над городом",
    "Практика SQLite",
  ],
  ["Клавиатура", "Монитор", "Блокнот", "Мышь", "Лампа", "Кабель"],
  [
    "Авто Альфа",
    "Авто Бета",
    "Авто Гамма",
    "Авто Дельта",
    "Авто Эпсилон",
    "Авто Дзета",
  ],
  [
    "Номер 101",
    "Номер 102",
    "Номер 201",
    "Номер 202",
    "Номер 301",
    "Номер 302",
  ],
  [
    "Тропы Карелии",
    "Вершины Алтая",
    "Горная тропа",
    "Берег Байкала",
    "Лесной маршрут",
    "Озёрный маршрут",
  ],
  [
    "Утренний фитнес",
    "Силовой зал",
    "Плавание",
    "Йога",
    "Вечерний фитнес",
    "Растяжка",
  ],
];
const q = (v: string) => "'" + v.replaceAll("'", "''") + "'";
export function seed(v: Variant, extra = false) {
  const [a, b, c, d] = v.tables;
  // Generic column names are deliberately shared across domains to compare learning outcomes.
  let sql = `PRAGMA foreign_keys=ON;
 CREATE TABLE ${a}(id INTEGER PRIMARY KEY,name TEXT NOT NULL);
 CREATE TABLE ${b}(id INTEGER PRIMARY KEY,name TEXT NOT NULL,group_id INTEGER NOT NULL REFERENCES ${a}(id),value REAL NOT NULL CHECK(value>=0));
 CREATE TABLE ${c}(id INTEGER PRIMARY KEY,name TEXT NOT NULL,city TEXT);
 CREATE TABLE ${d}(id INTEGER PRIMARY KEY,item_id INTEGER NOT NULL REFERENCES ${b}(id),person_id INTEGER NOT NULL REFERENCES ${c}(id),quantity INTEGER NOT NULL CHECK(quantity>0),date TEXT NOT NULL);
 `;
  names[v.id - 1].forEach(
    (n, i) => (sql += `INSERT INTO ${a} VALUES(${i + 1},${q(n)});`),
  );
  items[v.id - 1].forEach(
    (n, i) =>
      (sql += `INSERT INTO ${b} VALUES(${i + 1},${q(n)},${[1, 2, 1, 3, 2, 3][i]},${[400, 1200, 600, 900, 400, 1500][i] + (extra ? i * 37 : 0)});`),
  );
  (v.id === 3
    ? [
        "Диагностика",
        "Замена масла",
        "Шиномонтаж",
        "Проверка тормозов",
        "Мойка",
      ]
    : [
        "Участник Альфа",
        "Участник Бета",
        "Участник Гамма",
        "Участник Дельта",
        "Участник Эпсилон",
      ]
  ).forEach(
    (n, i) =>
      (sql += `INSERT INTO ${c} VALUES(${i + 1},${q(n)},${i === 4 ? "NULL" : q(["Пермь", "Омск", "Пермь", "Тула"][i])});`),
  );
  [
    [1, 1, 2],
    [2, 2, 1],
    [1, 3, 1],
    [3, 1, 3],
    [4, 2, 2],
    [5, 4, 1],
    [2, 1, 2],
    [6, 3, 1],
  ].forEach(
    ([it, p, n], i) =>
      (sql += `INSERT INTO ${d} VALUES(${i + 1},${it},${p},${n},'2026-09-${String(i + 10).padStart(2, "0")}');`),
  );
  if (extra)
    sql += `INSERT INTO ${b} VALUES(7,'Дополнительная запись',4,2100);INSERT INTO ${c} VALUES(6,'Участник Тест',NULL);INSERT INTO ${d} VALUES(9,7,6,4,'2026-10-01');`;
  return sql;
}
export const fieldHelp: Record<string, string> = {
  id: "Первичный ключ: уникальный идентификатор",
  name: "Название / вымышленное имя",
  group_id: "Внешний ключ родительской таблицы",
  value:
    "Учебный числовой показатель: стоимость; для автомобиля — стоимость обслуживания",
  city: "Город; NULL означает отсутствие сведений",
  item_id: "Внешний ключ объекта",
  person_id: "Внешний ключ участника / услуги",
  quantity:
    "Количество единиц; для выдачи — экземпляры, бронирования — ночи/места, посещения — занятия",
  date: "Дата события в формате YYYY-MM-DD",
};
