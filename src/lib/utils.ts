// Utilitaires Miam-Yum
// À compléter lors du développement

export function formatPrice(amount: number, currency = "CFA"): string {
  return `${amount.toLocaleString("fr-FR")} ${currency}`;
}

export function cn(...classes: (string | undefined | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
