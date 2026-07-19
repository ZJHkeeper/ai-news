export async function safeDb<T>(operation: Promise<T>, fallback: T): Promise<{ data: T; available: boolean }> {
  try { return { data: await operation, available: true }; }
  catch (error) {
    console.error("Database unavailable:", error instanceof Error ? error.message : error);
    return { data: fallback, available: false };
  }
}
