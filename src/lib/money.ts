export const usd0 = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
export const usd2 = (n: number) =>
  `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export type PayMethod = 'card' | 'ach';

/** Card / Apple Pay: 2.2% + $0.30 nonprofit rate. ACH: 0.8%, capped at $5.00. */
export function processingFee(amount: number, method: PayMethod): number {
  if (!(amount > 0)) return 0;
  const raw = method === 'card' ? amount * 0.022 + 0.3 : Math.min(amount * 0.008, 5);
  return Math.round(raw * 100) / 100;
}

/** Donor covers the fee → masjid keeps 100% of `amount`. */
export function giftTotals(amount: number, method: PayMethod, donorCoversFee: boolean) {
  const fee = processingFee(amount, method);
  const charged = Math.round((donorCoversFee ? amount + fee : amount) * 100) / 100;
  const masjidReceives = Math.round((donorCoversFee ? amount : amount - fee) * 100) / 100;
  return { fee, charged, masjidReceives };
}
