import { describe, expect, it } from "vitest";
import { emptyPost } from "@/lib/blog-editor";
import {
  continuesSession,
  normaliseForm,
  SESSION_GAP_MS,
  stableJson,
  versionDay,
  versionTime,
  type LatestVersion,
} from "@/lib/blog-versions";

const now = new Date("2026-12-24T12:00:00Z");
const minutesAgo = (m: number) => new Date(now.getTime() - m * 60_000);
const tope = { id: "u1", name: "Tope" };
const draft = (over: Partial<LatestVersion> = {}): LatestVersion => ({
  kind: "draft",
  savedBy: "u1",
  savedByName: "Tope",
  createdAt: minutesAgo(20),
  updatedAt: minutesAgo(2),
  ...over,
});

describe("continuesSession", () => {
  it("carries on the same person's recent draft", () => {
    expect(continuesSession(draft(), tope, "draft", now, true)).toBe(true);
    expect(continuesSession(draft(), tope, "published", now, true)).toBe(true);
  });

  it("starts a new version for someone else, after a pause, or after an hour", () => {
    expect(continuesSession(draft(), { id: "u2", name: "Ada" }, "draft", now, true)).toBe(false);
    expect(
      continuesSession(
        draft({ updatedAt: minutesAgo(SESSION_GAP_MS / 60_000 + 1) }),
        tope,
        "draft",
        now,
        true,
      ),
    ).toBe(false);
    expect(continuesSession(draft({ createdAt: minutesAgo(61) }), tope, "draft", now, true)).toBe(false);
  });

  it("never extends a published or restored version, and a restore always stands alone", () => {
    expect(continuesSession(draft({ kind: "published" }), tope, "draft", now, true)).toBe(false);
    expect(continuesSession(draft({ kind: "restored" }), tope, "draft", now, true)).toBe(false);
    expect(continuesSession(draft(), tope, "restored", now, true)).toBe(false);
    expect(continuesSession(undefined, tope, "draft", now, true)).toBe(false);
  });

  it("starts a new version once the draft is gone (discarded)", () => {
    expect(continuesSession(draft(), tope, "draft", now, false)).toBe(false);
  });

  it("tells the master key apart from a version nobody is named on", () => {
    const dev = { id: null, name: "Developer" };
    expect(
      continuesSession(draft({ savedBy: null, savedByName: "Developer" }), dev, "draft", now, true),
    ).toBe(true);
    expect(continuesSession(draft({ savedBy: null, savedByName: null }), dev, "draft", now, true)).toBe(
      false,
    );
  });
});

describe("stableJson", () => {
  it("ignores key order and undefined values", () => {
    expect(stableJson({ b: 1, a: [{ y: 2, x: 1 }], c: undefined })).toBe('{"a":[{"x":1,"y":2}],"b":1}');
    expect(stableJson({ a: 1, b: 2 })).toBe(stableJson({ b: 2, a: 1 }));
  });
});

describe("normaliseForm", () => {
  it("trims what Sanity would trim, so equal posts compare equal", () => {
    const form = { ...emptyPost("2026-12-24"), title: "  Lekki at night  " };
    expect(normaliseForm(form).title).toBe("Lekki at night");
    expect(stableJson(normaliseForm(normaliseForm(form)))).toBe(stableJson(normaliseForm(form)));
  });
});

describe("version dates", () => {
  it("says Today and Yesterday in Lagos time", () => {
    // 23:30 in Lagos on the 23rd is still "yesterday" when it's noon on the 24th.
    expect(versionDay(new Date("2026-12-24T08:00:00Z"), now)).toBe("Today");
    expect(versionDay(new Date("2026-12-23T22:30:00Z"), now)).toBe("Yesterday");
    expect(versionDay(new Date("2026-12-15T10:00:00Z"), now)).toBe("Tue 15 Dec");
    expect(versionDay(new Date("2025-12-15T10:00:00Z"), now)).toBe("Mon 15 Dec 2025");
  });

  it("gives the time in Lagos, 24-hour", () => {
    expect(versionTime(new Date("2026-12-24T13:05:00Z"))).toBe("14:05");
  });
});
