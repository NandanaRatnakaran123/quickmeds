/**
 * Preview mode shows the whole interface with sample data and no database.
 * It is on when no DATABASE_URL is set, or when DEMO_MODE is "true". Nothing is ever saved.
 */
export const isDemo = !process.env.DATABASE_URL || process.env.DEMO_MODE === "true";

/** Remembers that the preview visitor pressed "Log out". */
export const DEMO_SIGNED_OUT_COOKIE = "qm_demo_signed_out";

export const DEMO_MESSAGE = "This is a preview without a database, so nothing is saved.";
