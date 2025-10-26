export function isDatabaseAvailable() {
  return Boolean(process.env.DATABASE_URL);
}
