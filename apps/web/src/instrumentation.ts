/** Fails the server at start when a production secret is missing, instead of at the first request. */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { getConfig } = await import('./server/config');
    getConfig();
  }
}
