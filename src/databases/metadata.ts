import type { Variant } from "../types";
const mappings = [
  ["author_id", "price", "book_id", "reader_id", "copies", "loan_date"],
  [
    "category_id",
    "price",
    "product_id",
    "customer_id",
    "quantity",
    "order_date",
  ],
  ["client_id", "hourly_rate", "car_id", "service_id", "hours", "service_date"],
  ["room_type_id", "nightly_rate", "room_id", "guest_id", "nights", "check_in"],
  [
    "destination_id",
    "price",
    "tour_id",
    "tourist_id",
    "travelers",
    "booking_date",
  ],
  ["trainer_id", "fee", "membership_id", "member_id", "sessions", "visit_date"],
];
export function columns(v: Pick<Variant, "id">) {
  const [parent, value, item, person, quantity, date] = mappings[v.id - 1];
  return { parent, value, item, person, quantity, date };
}
export function semanticSql(v: Pick<Variant, "id">, text: string) {
  const c = columns(v);
  const map: Record<string, string> = {
    group_id: c.parent,
    value: c.value,
    item_id: c.item,
    person_id: c.person,
    quantity: c.quantity,
    date: c.date,
  };
  return text.replace(
    /\b(group_id|value|item_id|person_id|quantity|date)\b/g,
    (k) => map[k],
  );
}
/** Preserve quoted values while upgrading identifiers in legacy SQL drafts. */
export function migrateSql(v: Pick<Variant, "id">, sql: string) {
  return sql.replace(
    /'(?:''|[^'])*'|\b(?:group_id|value|item_id|person_id|quantity|date)\b/g,
    (part, offset) =>
      part.startsWith("'") ||
      (part === "date" && /^\s*\(/.test(sql.slice(offset + part.length)))
        ? part
        : semanticSql(v, part),
  );
}
export type Field = {
  name: string;
  type: string;
  description: string;
  key?: string;
  references?: string;
};
export function schemaFor(v: Variant) {
  const [a, b, c, d] = v.tables,
    m = columns(v),
    id: Field = {
      name: "id",
      type: "INTEGER",
      description: "Уникальный идентификатор записи",
      key: "PK",
    },
    name: Field = {
      name: "name",
      type: "TEXT NOT NULL",
      description: "Название или синтетическое обозначение объекта",
    };
  const field = (
    name: string,
    type: string,
    description: string,
    key?: string,
    references?: string,
  ): Field => ({ name, type, description, key, references });
  const data: Field[][] = [
    [id, name],
    [
      id,
      name,
      field(
        m.parent,
        "INTEGER NOT NULL",
        `Ссылка на ${v.labels[0].toLowerCase()}`,
        "FK",
        a + ".id",
      ),
      field(
        m.value,
        "REAL NOT NULL",
        v.id === 3
          ? "Базовая стоимость часа обслуживания автомобиля, руб."
          : v.id === 4
            ? "Стоимость ночи, руб."
            : v.id === 6
              ? "Стоимость занятия по абонементу, руб."
              : "Учебная цена единицы объекта, руб.",
      ),
    ],
    [
      id,
      name,
      field(
        "city",
        "TEXT",
        v.id === 3
          ? "Город оказания услуги; NULL — не указан"
          : "Город; NULL — сведения отсутствуют",
      ),
    ],
    [
      id,
      field(
        m.item,
        "INTEGER NOT NULL",
        `Ссылка на ${v.labels[1].toLowerCase()}`,
        "FK",
        b + ".id",
      ),
      field(
        m.person,
        "INTEGER NOT NULL",
        `Ссылка на ${v.labels[2].toLowerCase()}`,
        "FK",
        c + ".id",
      ),
      field(
        m.quantity,
        "INTEGER NOT NULL",
        v.id === 4
          ? "Количество ночей"
          : v.id === 3
            ? "Количество часов обслуживания"
            : v.id === 6
              ? "Количество занятий"
              : "Количество единиц; положительное целое",
      ),
      field(m.date, "TEXT NOT NULL", "Дата события YYYY-MM-DD"),
    ],
  ];
  return v.tables.map((name, i) => ({
    name,
    label: v.labels[i],
    fields: data[i],
  }));
}
