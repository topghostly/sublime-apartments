import { Pool, type PoolClient } from "pg";

// A phone hotspot or busy Wi-Fi can lose everything for a few seconds. Opening a connection is
// safe to repeat, because nothing has been sent to the database yet, so try again before giving
// up. Queries are never repeated: one that saves something might already have gone through.

/** No new attempt starts after this long. */
const KEEP_TRYING_MS = 15_000;

const NETWORK_CODES = new Set([
  "ETIMEDOUT",
  "ENETUNREACH",
  "EHOSTUNREACH",
  "ECONNREFUSED",
  "ECONNRESET",
  "EPIPE",
  "ENOTFOUND",
  "EAI_AGAIN",
]);
/** The same troubles as node-postgres words them, without a code. */
const CUT_OFF = /^(Connection terminated|timeout expired)/;

/** The database was not reached. False when it answered with an error, such as a wrong password. */
function notReached(err: unknown) {
  if (!(err instanceof Error)) return false;
  return NETWORK_CODES.has((err as NodeJS.ErrnoException).code ?? "") || CUT_OFF.test(err.message);
}

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

type Done = (err: Error | undefined, client: PoolClient | undefined, release: PoolClient["release"]) => void;

/** node-postgres's pool, for a network that sometimes drops out. */
export class SteadyPool extends Pool {
  constructor(...args: ConstructorParameters<typeof Pool>) {
    super(...args);
    // A connection that is cut while it waits is thrown away by the pool and replaced when
    // needed. Without a listener, Node would stop the whole server over it.
    this.on("error", (err) => console.warn("A waiting database connection was cut:", err.message));
  }

  connect(): Promise<PoolClient>;
  connect(done: Done): void;
  connect(done?: Done) {
    const client = this.open();
    if (!done) return client;
    // pool.query() comes through here.
    client.then(
      (c) => done(undefined, c, c.release),
      (err) => done(err, undefined, () => {}),
    );
  }

  private async open(): Promise<PoolClient> {
    // performance.now(), not Date.now(): Next refuses the time of day while it prepares a page.
    const stop = performance.now() + KEEP_TRYING_MS;
    for (let wait = 250; ; wait = Math.min(wait * 2, 2_000)) {
      try {
        return await super.connect();
      } catch (err) {
        if (!notReached(err) || performance.now() + wait > stop) throw err;
        await pause(wait);
      }
    }
  }
}
