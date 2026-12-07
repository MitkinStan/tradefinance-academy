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

// Deferral of the beneficiary with discounting: shared by the three China partner banks.
const chinaDiscountFlows: SchemeFlow[] = [
  { from: "seller", to: "importer", n: "1", label: "Поставка с коммерческой отсрочкой" },
  { from: "seller", to: "partner", n: "2", label: "Документы по аккредитиву" },
  { from: "partner", to: "sber", n: "3", label: "Документы на проверку" },
  { from: "partner", to: "seller", n: "4", label: "Досрочный платёж за вычетом дисконтирования" },
  { from: "importer", to: "sber", n: "5", label: "Возмещение по окончании отсрочки" },
  { from: "sber", to: "partner", n: "6", label: "Платёж в дату отсрочки" },
];

const chinaDiscountScheme = (partner: string): Scheme => ({
  actors: [
    { id: "seller", label: "Поставщик, Китай", tone: "partner" },
    { id: "partner", label: partner, tone: "bank" },
    { id: "sber", label: "Сбербанк", tone: "bank" },
    { id: "importer", label: "Покупатель (РФ)", tone: "client" },
  ],
  flows: chinaDiscountFlows,
});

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
  // Международный бизнес (раздел 6).
  "intl-india-lc": {
    actors: [
      { id: "buyer", label: "Покупатель (РФ)", tone: "client" },
      { id: "sber", label: "Сбербанк", tone: "bank" },
      { id: "filial", label: "Филиал Сбера, Индия", tone: "bank" },
      { id: "seller", label: "Поставщик, Индия", tone: "partner" },
    ],
    flows: [
      { from: "buyer", to: "sber", n: "1", label: "Заявление на аккредитив" },
      { from: "sber", to: "filial", n: "2", label: "Выпуск и авизование" },
      { from: "filial", to: "seller", n: "3", label: "Авизование аккредитива" },
      { from: "seller", to: "buyer", n: "4", label: "Поставка" },
      { from: "seller", to: "filial", n: "5", label: "Документы" },
      { from: "filial", to: "seller", n: "6", label: "Платёж в INR (при необходимости досрочно)" },
      { from: "buyer", to: "sber", n: "7", label: "Погашение (при отсрочке)" },
    ],
  },
  "intl-india-guarantee": {
    actors: [
      { id: "buyer", label: "Покупатель (РФ)", tone: "client" },
      { id: "cg", label: "Банк-контргарант (РФ)", tone: "bank" },
      { id: "filial", label: "Филиал Сбера, Индия", tone: "bank" },
      { id: "seller", label: "Поставщик, Индия", tone: "partner" },
    ],
    flows: [
      { from: "buyer", to: "cg", n: "1", label: "Обращение за контргарантией" },
      { from: "cg", to: "filial", n: "2", label: "Контргарантия (СПФС/Finline)" },
      { from: "filial", to: "seller", n: "3", label: "Банковская гарантия" },
      { from: "seller", to: "buyer", n: "4", label: "Поставка с отсрочкой" },
    ],
  },
  "intl-china-sber": {
    actors: [
      { id: "importer", label: "Импортёр (РФ)", tone: "client" },
      { id: "sber", label: "Сбербанк", tone: "bank" },
      { id: "partner", label: "Банк-партнёр, Китай", tone: "bank" },
      { id: "seller", label: "Поставщик, Китай", tone: "partner" },
    ],
    flows: [
      { from: "importer", to: "sber", n: "1", label: "Заявление на аккредитив" },
      { from: "sber", to: "partner", n: "2", label: "Выпуск аккредитива" },
      { from: "partner", to: "seller", n: "3", label: "Авизование" },
      { from: "seller", to: "importer", n: "4", label: "Поставка товара" },
      { from: "seller", to: "partner", n: "5", label: "Документы для оплаты" },
      { from: "partner", to: "sber", n: "6", label: "Документы в Сбербанк" },
      { from: "sber", to: "partner", n: "7", label: "Платёж в CNY" },
      { from: "sber", to: "importer", n: "8", label: "Отсрочка (CNY/RUB)" },
      { from: "importer", to: "sber", n: "9", label: "Погашение после отсрочки" },
    ],
  },
  "intl-china-shanghai": chinaDiscountScheme("Банк Шанхай (подтв. ВТБ Шанхай)"),
  "intl-china-kunlun": chinaDiscountScheme("Bank of K (KunLun)"),
  "intl-china-bankd": chinaDiscountScheme("Bank of D"),
  "intl-export-lc": {
    actors: [
      { id: "buyer", label: "Покупатель за рубежом", tone: "partner" },
      { id: "bbank", label: "Банк покупателя", tone: "bank" },
      { id: "sber", label: "Сбербанк", tone: "bank" },
      { id: "exporter", label: "Экспортёр (РФ)", tone: "client" },
    ],
    flows: [
      { from: "buyer", to: "bbank", n: "1", label: "Заявление на аккредитив" },
      { from: "bbank", to: "sber", n: "2", label: "Аккредитив в пользу экспортёра" },
      { from: "sber", to: "exporter", n: "3", label: "Авизование и подтверждение" },
      { from: "exporter", to: "buyer", n: "4", label: "Поставка по контракту" },
      { from: "exporter", to: "sber", n: "5", label: "Документы на оплату" },
      { from: "sber", to: "exporter", n: "6", label: "Платёж против документов" },
    ],
  },
  "intl-agent-lc": {
    actors: [
      { id: "client", label: "Клиент (РФ)", tone: "client" },
      { id: "sber", label: "Сбербанк", tone: "bank" },
      { id: "agent", label: "Платёжный агент", tone: "partner" },
      { id: "seller", label: "Поставщик", tone: "partner" },
    ],
    flows: [
      { from: "client", to: "sber", n: "1", label: "Заявление на аккредитив в пользу агента" },
      { from: "sber", to: "agent", n: "2", label: "Выпуск аккредитива (сумма + комиссия)" },
      { from: "agent", to: "seller", n: "3", label: "Платёж по договору" },
      { from: "agent", to: "sber", n: "4", label: "Документ исполнения (MT103 или поручение)" },
      { from: "sber", to: "agent", n: "5", label: "Средства на счёт агента" },
      { from: "sber", to: "client", n: "6", label: "Опция: отсрочка платежа" },
      { from: "client", to: "sber", n: "7", label: "Опция: возмещение финансирования" },
    ],
  },
};
