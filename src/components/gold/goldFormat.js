const numberFormat = new Intl.NumberFormat("en-US");

export const formatAmount = (value) => numberFormat.format(Number(value) || 0);
