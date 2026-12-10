/** Prices travel as decimal units in the API and are stored as integer cents to avoid float drift. */
export const toCents = (amount: number) => Math.round(amount * 100);
