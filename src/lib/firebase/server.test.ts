import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const cert = vi.fn((sa: unknown) => ({ __cert: sa }));
const initializeApp = vi.fn((_opts: unknown, name: string) => ({ name }));
const getApps = vi.fn((): { name: string }[] => []);
vi.mock("firebase-admin/app", () => ({ cert, initializeApp, getApps }));

const getFirestore = vi.fn((app: unknown) => ({ __db: app }));
vi.mock("firebase-admin/firestore", () => ({ getFirestore }));

const PEM =
  "-----BEGIN PRIVATE KEY-----\nabc\ndef\n-----END PRIVATE KEY-----\n";
const ESCAPED = PEM.replace(/\n/g, "\\n");

const VARS = [
  "FIREBASE_PROJECT_ID",
  "FIREBASE_CLIENT_EMAIL",
  "FIREBASE_PRIVATE_KEY",
] as const;
const original = Object.fromEntries(VARS.map((v) => [v, process.env[v]]));

/** Fresh module graph so requireEnv's cache never leaks between tests. */
async function load() {
  vi.resetModules();
  return import("./server");
}

beforeEach(() => {
  vi.clearAllMocks();
  getApps.mockReturnValue([]);
  process.env.FIREBASE_PROJECT_ID = "demo-project";
  process.env.FIREBASE_CLIENT_EMAIL = "svc@demo-project.iam.gserviceaccount.com";
  process.env.FIREBASE_PRIVATE_KEY = ESCAPED;
});

afterEach(() => {
  for (const v of VARS) {
    if (original[v] === undefined) delete process.env[v];
    else process.env[v] = original[v];
  }
});

describe("normalizePrivateKey", () => {
  it("turns literal \\n sequences into newlines", async () => {
    const { normalizePrivateKey } = await load();
    expect(normalizePrivateKey(ESCAPED)).toBe(PEM);
  });

  it("leaves a key with real newlines untouched", async () => {
    const { normalizePrivateKey } = await load();
    expect(normalizePrivateKey(PEM)).toBe(PEM.trim());
  });

  it("strips wrapping quotes and whitespace", async () => {
    const { normalizePrivateKey } = await load();
    expect(normalizePrivateKey(`  "${ESCAPED}"  `)).toBe(PEM);
  });
});

describe("getServiceFirestore", () => {
  it("initializes a named app from the service account env vars", async () => {
    const { getServiceFirestore } = await load();
    getServiceFirestore();
    expect(cert).toHaveBeenCalledWith({
      projectId: "demo-project",
      clientEmail: "svc@demo-project.iam.gserviceaccount.com",
      privateKey: PEM,
    });
    expect(initializeApp).toHaveBeenCalledWith(
      { credential: expect.anything() },
      "contact-server",
    );
    expect(getFirestore).toHaveBeenCalledWith({ name: "contact-server" });
  });

  it("reuses an existing app instead of initializing twice", async () => {
    getApps.mockReturnValue([{ name: "contact-server" }]);
    const { getServiceFirestore } = await load();
    getServiceFirestore();
    expect(initializeApp).not.toHaveBeenCalled();
    expect(getFirestore).toHaveBeenCalledWith({ name: "contact-server" });
  });

  it.each(VARS)("throws naming %s when it is missing", async (name) => {
    delete process.env[name];
    const { getServiceFirestore } = await load();
    expect(() => getServiceFirestore()).toThrowError(new RegExp(name));
  });
});
