const inNepal = { timeZone: "Asia/Kathmandu" };
const day = new Intl.DateTimeFormat("en-GB", {
  ...inNepal,
  day: "numeric",
  month: "short",
  year: "numeric",
});
const time = new Intl.DateTimeFormat("en-GB", {
  ...inNepal,
  hour: "2-digit",
  minute: "2-digit",
});
const amount = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
export const money = (n: number) => "NPR " + amount.format(n / 100);
export const eventDay = (s: string) => day.format(new Date(s));
export const eventTime = (s: string) => time.format(new Date(s)) + " NPT";
export const date = (s: string) => eventDay(s) + ", " + eventTime(s);
