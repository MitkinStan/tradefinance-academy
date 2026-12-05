// Deal schemes redrawn from the source decks, keyed by block slug.
// Rendered as a sequence diagram: actors are columns in the given order, flows are rows in the given order.

export type SchemeActor = { id: string; label: string; tone?: "bank" | "client" | "partner" };
export type SchemeFlow = { from: string; to: string; n: string; label: string; dashed?: boolean };
export type Scheme = { actors: SchemeActor[]; flows: SchemeFlow[] };

// Shared column orders: bank in the middle for letters of credit, factor in the middle for factoring.
const lcActors = (buyer: string, seller: string, bank = "Банк"): SchemeActor[] => [
  { id: "buyer", label: buyer, tone: "client" },
  { id: "bank", label: bank, tone: "bank" },
  { id: "seller", label: seller, tone: "partner" },
];

const factActors = (supplier: string, buyer: string, factor = "Фактор"): SchemeActor[] => [
  { id: "supplier", label: supplier, tone: "partner" },
  { id: "factor", label: factor, tone: "bank" },
  { id: "buyer", label: buyer, tone: "client" },
];

const lcBase: SchemeFlow[] = [
  { from: "buyer", to: "bank", n: "1", label: "Заявление на открытие" },
  { from: "bank", to: "seller", n: "2", label: "Авизование" },
  { from: "seller", to: "buyer", n: "3", label: "Поставка" },
  { from: "seller", to: "bank", n: "4", label: "Документы" },
];

const factFlows = (financing: string, extra: SchemeFlow[] = []): SchemeFlow[] => [
  { from: "supplier", to: "buyer", n: "1", label: "Поставка с отсрочкой" },
  { from: "supplier", to: "factor", n: "2", label: "Уступка требования" },
  { from: "factor", to: "supplier", n: "3", label: financing },
  { from: "buyer", to: "factor", n: "4", label: "Оплата по окончании отсрочки" },
  ...extra,
];

export const schemes: Record<string, Scheme> = {
  "covered-letter": {
    actors: lcActors("Покупатель", "Поставщик"),
    flows: [
      { from: "buyer", to: "bank", n: "1", label: "Открытие аккредитива" },
      { from: "seller", to: "buyer", n: "2", label: "Отгрузка" },
      { from: "seller", to: "bank", n: "3", label: "Документы" },
      { from: "bank", to: "seller", n: "4", label: "Проверка и платёж" },
    ],
  },
  "uncovered-overview": {
    actors: lcActors("Покупатель", "Продавец"),
    flows: [
      ...lcBase,
      { from: "bank", to: "seller", n: "5", label: "Проверка и платёж" },
      { from: "bank", to: "buyer", n: "6", label: "Отсрочка банка" },
      { from: "buyer", to: "bank", n: "7", label: "Возмещение платежа" },
    ],
  },
  "uncovered-settlement": {
    actors: lcActors("Покупатель", "Продавец"),
    flows: [
      ...lcBase,
      { from: "bank", to: "seller", n: "5–6", label: "Проверка и платёж" },
      { from: "buyer", to: "bank", n: "7", label: "Возмещение платежа" },
    ],
  },
  "uncovered-deferral": {
    actors: lcActors("Покупатель", "Продавец"),
    flows: [
      { from: "buyer", to: "bank", n: "1", label: "Заявление на открытие" },
      { from: "bank", to: "seller", n: "2", label: "Авизование" },
      { from: "seller", to: "buyer", n: "3", label: "Счёт на оплату" },
      { from: "buyer", to: "bank", n: "4", label: "Счёт в банк" },
      { from: "bank", to: "seller", n: "5", label: "Проверка и платёж" },
      { from: "bank", to: "buyer", n: "6", label: "Отсрочка банка" },
      { from: "buyer", to: "bank", n: "7", label: "Возмещение платежа" },
    ],
  },
  "uncovered-early": {
    actors: lcActors("Покупатель", "Поставщик"),
    flows: [
      { from: "bank", to: "seller", n: "1", label: "Открытие аккредитива" },
      { from: "seller", to: "buyer", n: "2", label: "Отгрузка" },
      { from: "seller", to: "bank", n: "3", label: "Документы и заявление" },
      { from: "bank", to: "seller", n: "4–5", label: "Досрочный платёж" },
      { from: "buyer", to: "bank", n: "6", label: "Возмещение платежа" },
    ],
  },
  "uncovered-guarantee": {
    actors: lcActors("Принципал", "Бенефициар"),
    flows: [
      { from: "buyer", to: "bank", n: "1", label: "Открытие аккредитива" },
      { from: "bank", to: "seller", n: "2", label: "Авизование" },
      { from: "buyer", to: "seller", n: "3", label: "Обязательства не исполнены", dashed: true },
      { from: "seller", to: "bank", n: "4", label: "Требование платежа" },
      { from: "bank", to: "seller", n: "5–6", label: "Проверка и платёж" },
      { from: "buyer", to: "bank", n: "7", label: "Возмещение платежа" },
    ],
  },
  "uncovered-instructing": {
    actors: [
      { id: "head", label: "Головная компания", tone: "client" },
      { id: "friend", label: "Компания группы", tone: "client" },
      { id: "bank", label: "Банк", tone: "bank" },
      { id: "seller", label: "Продавец", tone: "partner" },
    ],
    flows: [
      { from: "head", to: "friend", n: "1", label: "Поручение" },
      { from: "friend", to: "bank", n: "2", label: "Заявление" },
      { from: "bank", to: "seller", n: "3", label: "Аккредитив с отсрочкой" },
      { from: "bank", to: "seller", n: "4", label: "Платёж" },
      { from: "friend", to: "bank", n: "5", label: "Плата и погашение" },
    ],
  },
  "escrow-account": {
    actors: lcActors("Заказчик", "Подрядчик", "Банк (счёт эскроу)"),
    flows: [
      { from: "buyer", to: "bank", n: "1", label: "Депонирование средств" },
      { from: "seller", to: "buyer", n: "2", label: "Работы или поставка" },
      { from: "seller", to: "bank", n: "3", label: "Документы" },
      { from: "bank", to: "seller", n: "4", label: "Проверка и платёж" },
    ],
  },
  "escrow-credit": {
    actors: lcActors("Заказчик", "Подрядчик (заёмщик)", "Банк (счёт эскроу)"),
    flows: [
      { from: "buyer", to: "bank", n: "1", label: "Контракт и депозит" },
      { from: "bank", to: "seller", n: "2", label: "Кредит по спец. ставке" },
      { from: "seller", to: "buyer", n: "3", label: "Работы или поставка" },
      { from: "seller", to: "bank", n: "4", label: "Документы" },
      { from: "bank", to: "seller", n: "5", label: "Платёж на погашение кредита" },
    ],
  },
  "factoring-overview": {
    actors: factActors("Поставщик", "Покупатель"),
    flows: factFlows("Финансирование"),
  },
  "factoring-non-regress": {
    actors: factActors("Поставщик", "Покупатель"),
    flows: factFlows("Финансирование до 95%"),
  },
  "factoring-regress": {
    actors: factActors("Поставщик", "Покупатель"),
    flows: factFlows("Финансирование до 100%", [
      { from: "supplier", to: "factor", n: "!", label: "При неоплате — возврат денег", dashed: true },
    ]),
  },
  "factoring-development": {
    actors: factActors("Поставщик", "Покупатель"),
    flows: [
      { from: "buyer", to: "supplier", n: "1", label: "Подтверждённый заказ" },
      { from: "supplier", to: "factor", n: "2", label: "Уступка будущих требований" },
      { from: "factor", to: "supplier", n: "3", label: "Финансирование до 100%" },
      { from: "supplier", to: "buyer", n: "4", label: "Поставка" },
      { from: "buyer", to: "factor", n: "4", label: "Погашение требований" },
    ],
  },
  "agent-factoring-terms": {
    actors: factActors("Поставщик", "Покупатель"),
    flows: [
      { from: "supplier", to: "buyer", n: "1", label: "Поставка" },
      { from: "buyer", to: "factor", n: "2", label: "Поручение на оплату" },
      { from: "factor", to: "supplier", n: "3", label: "Оплата 100%" },
      { from: "buyer", to: "factor", n: "4", label: "Возврат платежа и комиссия" },
    ],
  },
};
