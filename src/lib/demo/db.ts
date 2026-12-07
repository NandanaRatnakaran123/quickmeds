// A read-only stand-in for the parts of Prisma that the pages use. It has no write methods.
import { demoTables } from "./data";

type Row = Record<string, unknown>;
type Where = Record<string, unknown>;
type Order = Record<string, "asc" | "desc">;
type Args = { where?: Where; orderBy?: Order | Order[]; take?: number };

const isFilter = (value: unknown): value is Where =>
  typeof value === "object" && value !== null && !(value instanceof Date);

const OPERATORS = ["equals", "contains", "not", "gt", "lte", "mode"];

function compare(actual: unknown, filter: Where) {
  const fold = (value: unknown) => (filter.mode === "insensitive" && typeof value === "string" ? value.toLowerCase() : value);
  return Object.entries(filter).every(([operator, expected]) => {
    if (operator === "mode") return true;
    if (operator === "equals") return fold(actual) === fold(expected);
    if (operator === "not") return actual !== expected;
    if (operator === "contains") return typeof actual === "string" && String(fold(actual)).includes(String(fold(expected)));
    if (operator === "gt") return (actual as number) > (expected as number);
    return (actual as number) <= (expected as number);
  });
}

function matches(row: Row, where: Where = {}): boolean {
  return Object.entries(where).every(([key, expected]) => {
    if (expected === undefined) return true;
    if (key === "OR") return (expected as Where[]).some((option) => matches(row, option));
    if (!isFilter(expected)) return row[key] === expected;
    if (Object.keys(expected).every((k) => OPERATORS.includes(k))) return compare(row[key], expected);
    // Otherwise a filter on a related record, such as { category: { slug } }.
    return isFilter(row[key]) && matches(row[key] as Row, expected);
  });
}

function sort(rows: Row[], orderBy: Args["orderBy"]) {
  const rules = [orderBy ?? []].flat().flatMap((rule) => Object.entries(rule));
  return [...rows].sort((a, b) => {
    for (const [key, direction] of rules) {
      const [x, y] = [a[key] as string, b[key] as string];
      if (x < y) return direction === "asc" ? -1 : 1;
      if (x > y) return direction === "asc" ? 1 : -1;
    }
    return 0;
  });
}

function table(rows: Row[]) {
  const findMany = async ({ where, orderBy, take }: Args = {}) =>
    sort(rows.filter((row) => matches(row, where)), orderBy).slice(0, take);
  const findFirst = async (args: Args = {}) => (await findMany(args))[0] ?? null;
  return {
    findMany,
    findFirst,
    findUnique: findFirst,
    findUniqueOrThrow: async (args: Args) => {
      const row = await findFirst(args);
      if (!row) throw new Error("Record not found");
      return row;
    },
    count: async (args: Args = {}) => (await findMany(args)).length,
  };
}

export const demoDb = Object.fromEntries(Object.entries(demoTables).map(([name, rows]) => [name, table(rows as Row[])]));
