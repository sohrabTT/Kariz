/**
 * Formats a monetary amount.
 *
 * The demo backend stores deal amounts in Toman (Iranian currency).
 * When the configured currency is "IRR", amounts are displayed with the
 * "تومان" suffix instead of using the ISO "ریال" code.
 */
export const formatMoney = (amount: number, currency = "IRR"): string => {
  if (currency === "IRR") {
    return `${Intl.NumberFormat("fa-IR", {
      maximumFractionDigits: 0,
    }).format(amount)} تومان`;
  }
  return amount.toLocaleString("fa-IR", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
  });
};

export const formatMoneyCompact = (amount: number, currency = "IRR"): string => {
  if (currency === "IRR") {
    return `${Intl.NumberFormat("fa-IR", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(amount)} تومان`;
  }
  return amount.toLocaleString("fa-IR", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    notation: "compact",
    minimumSignificantDigits: 3,
  });
};
