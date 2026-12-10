export function formatGold(amount) {
  return `${Number(amount || 0).toLocaleString('en-US')} gold`;
}

export function formatDate(iso) {
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const PAYMENT_LABELS = {
  gold: '💰 Gold coins',
  fish: '🐟 Barrels of fish',
  barter: '⚔️ Barter (weapons, furs…)',
};
