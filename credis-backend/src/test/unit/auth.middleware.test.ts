import { describe, it, expect, jest } from "@jest/globals";
import jwt from "jsonwebtoken";
import { authMiddleware } from "../../middlewares/auth.middleware.js";

// Minimal fake Hono Context: just enough surface area (req.header, set/get,
// json) for authMiddleware to run against, without booting a real server.
function createContext(headers: Record<string, string> = {}) {
  const store: Record<string, unknown> = {};
  return {
    req: {
      header: (name: string) => headers[name],
    },
    set: (key: string, value: unknown) => {
      store[key] = value;
    },
    get: (key: string) => store[key],
    json: jest.fn((body: unknown, status: number) => ({ body, status })),
  } as any;
}

describe("authMiddleware", () => {
  it("rejects requests with no token at all", async () => {
    const c = createContext();
    const next = jest.fn(async () => {});

    const result = await authMiddleware(c, next);

    expect(next).not.toHaveBeenCalled();
    expect(c.json).toHaveBeenCalledWith(
      { error: "Unauthorized from routes" },
      401
    );
  });

  it("rejects a forged token signed with the wrong secret", async () => {
    const forged = jwt.sign({ id: "attacker", storeId: "store_B" }, "wrong");
    const c = createContext({ Authorization: `Bearer ${forged}` });
    const next = jest.fn(async () => {});

    await authMiddleware(c, next);

    expect(next).not.toHaveBeenCalled();
    expect(c.json).toHaveBeenCalledWith({ error: "Invalid token" }, 401);
  });

  it("accepts a valid Bearer token and attaches the decoded user to context", async () => {
    const token = jwt.sign(
      { id: "owner_1", storeId: "store_A" },
      process.env.JWT_SECRET as string
    );
    const c = createContext({ Authorization: `Bearer ${token}` });
    const next = jest.fn(async () => {});

    await authMiddleware(c, next);

    expect(next).toHaveBeenCalled();
    expect(c.get("user")).toMatchObject({ id: "owner_1", storeId: "store_A" });
  });

  it("accepts a valid token from the accessToken cookie", async () => {
    const token = jwt.sign(
      { id: "owner_2", storeId: "store_B" },
      process.env.JWT_SECRET as string
    );
    const c = createContext({ Cookie: `accessToken=${token}; other=1` });
    const next = jest.fn(async () => {});

    await authMiddleware(c, next);

    expect(next).toHaveBeenCalled();
    expect(c.get("user")).toMatchObject({ id: "owner_2", storeId: "store_B" });
  });
});
