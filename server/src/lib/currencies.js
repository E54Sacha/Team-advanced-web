// Currencies accepted by the market. Every price is stored in gold;
// `rate` is how many gold coins one unit of the currency is worth.
export const CURRENCIES = {
  gold: { code: 'gold', label: 'Gold coins', unit: 'gold', icon: '💰', rate: 1 },
  fish: { code: 'fish', label: 'Barrels of fish', unit: 'barrels of fish', icon: '🐟', rate: 25 },
  yak: { code: 'yak', label: 'Yak furs', unit: 'yak furs', icon: '🐂', rate: 60 },
  iron: { code: 'iron', label: 'Gronckle iron ingots', unit: 'Gronckle iron ingots', icon: '⛓️', rate: 150 },
  scales: { code: 'scales', label: 'Dragon scales', unit: 'dragon scales', icon: '🐲', rate: 400 },
};

export const CURRENCY_CODES = Object.keys(CURRENCIES);

// Converts a gold amount into a currency. Rounded up: the market never loses money.
export function convertFromGold(gold, code) {
  const currency = CURRENCIES[code];
  if (!currency) throw new Error(`Unknown currency ${code}`);
  return Math.ceil(gold / currency.rate);
}
