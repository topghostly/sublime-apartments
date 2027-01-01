import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SteadyPool } from "./pool";

/** What Node reports when none of the database's addresses answered. */
const noAnswer = () =>
  Object.assign(new AggregateError([Object.assign(new Error("connect ETIMEDOUT"), { code: "ETIMEDOUT" })]), {
    code: "ETIMEDOUT",
  });

/** A pool whose connections fail with each of these errors in turn, and then work. */
function poolThatFails(...failures: Error[]) {
  const seen = { connects: 0, queries: 0 };
  class FakeClient extends EventEmitter {
    _queryable = true;
    _ending = false;
    connect(done: (err?: Error) => void) {
      const failure = failures[seen.connects++];
      queueMicrotask(() => done(failure));
    }
    query(_text: string, _values: unknown, done: (err: undefined, res: unknown) => void) {
      seen.queries++;
      queueMicrotask(() => done(undefined, { rows: [{ ok: 1 }] }));
    }
    isConnected() {
      return true;
    }
    end(done?: () => void) {
      done?.();
    }
    ref() {}
    unref() {}
  }
  const pool = new SteadyPool({ Client: FakeClient } as never);
  return { pool, seen };
}

describe("SteadyPool", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  /** Runs the clock forward until the work is done. */
  const finish = async <T>(work: Promise<T>) => {
    const result = work.then(
      (value) => ({ value, err: undefined }),
      (err: unknown) => ({ value: undefined, err }),
    );
    await vi.advanceTimersByTimeAsync(60_000);
    return result;
  };

  it("tries again when the database did not answer, then runs the query once", async () => {
    const { pool, seen } = poolThatFails(noAnswer(), noAnswer());
    const { value, err } = await finish(pool.query("select 1"));
    expect(err).toBeUndefined();
    expect(value?.rows).toEqual([{ ok: 1 }]);
    expect(seen).toEqual({ connects: 3, queries: 1 });
  });

  it("does the same for a connection that is checked out for a transaction", async () => {
    const { pool, seen } = poolThatFails(new Error("Connection terminated unexpectedly"));
    const { value, err } = await finish(pool.connect());
    expect(err).toBeUndefined();
    value?.release();
    expect(seen.connects).toBe(2);
  });

  it("does not try again when the database answered and said no", async () => {
    const refused = Object.assign(new Error("password authentication failed"), { code: "28P01" });
    const { pool, seen } = poolThatFails(refused);
    const { err } = await finish(pool.query("select 1"));
    expect(err).toBe(refused);
    expect(seen.connects).toBe(1);
  });

  it("gives up with the real reason when the network stays down", async () => {
    const { pool, seen } = poolThatFails(...Array.from({ length: 50 }, noAnswer));
    const { err } = await finish(pool.query("select 1"));
    expect(err).toMatchObject({ code: "ETIMEDOUT" });
    expect(seen.connects).toBeGreaterThan(2);
    expect(seen.connects).toBeLessThan(15);
  });

  it("never asks for the time of day, which Next refuses while it prepares a page", async () => {
    const { pool } = poolThatFails(noAnswer());
    const now = vi.spyOn(Date, "now");
    const work = pool.query("select 1");
    expect(now).not.toHaveBeenCalled();
    now.mockRestore();
    expect((await finish(work)).err).toBeUndefined();
  });

  it("survives a waiting connection being cut", async () => {
    const { pool } = poolThatFails();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => pool.emit("error", noAnswer(), {} as never)).not.toThrow();
  });
});
