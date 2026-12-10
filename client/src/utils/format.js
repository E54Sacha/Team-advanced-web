export function formatGold(amount) {
  return `${Number(amount || 0).toLocaleString('en-US')} gold`;
}

/** "3,960 barrels of fish" — amount already converted. */
export function formatAmount(amount, currency) {
  return `${Number(amount || 0).toLocaleString('en-US')} ${currency?.unit || 'gold'}`;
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

// Link to a product page from its kind.
export const productPath = (kind, id) => `/${kind === 'item' ? 'goods' : 'dragons'}/${id}`;
