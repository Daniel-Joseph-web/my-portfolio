export const PORTFOLIO_ADMIN_EMAILS = new Set([
  "josepholuwafemidaniel@gmail.com",
  "bigsgrace854@gmail.com",
  "lotusharper460@gmail.com",
]);

export function isPortfolioAdminEmail(email: string | undefined | null) {
  return Boolean(email && PORTFOLIO_ADMIN_EMAILS.has(email.trim().toLowerCase()));
}
