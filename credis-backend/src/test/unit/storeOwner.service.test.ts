import { describe, it, expect, beforeEach, afterEach, jest } from "@jest/globals";
import jwt from "jsonwebtoken";
import { StoreOwnerService } from "../../services/storeOwner.service.js";
import { StoreOwnerRepository } from "../../repositories/storeOwner.repository.js";

// setup.ts sets JWT_SECRET/JWT_REFRESH_SECRET before this module is
// imported, so StoreOwnerService's module-level "refuse to start without
// secrets" guard does not throw here.

function createService(): any {
  const service: any = new StoreOwnerService();
  return service;
}

describe("StoreOwnerService.verifyAccessToken", () => {
  let service: any;

  beforeEach(() => {
    service = createService();
  });

  it("returns the decoded payload for a token signed with JWT_SECRET", () => {
    const token = jwt.sign(
      { id: "owner_1", phoneNumber: "12345678", name: "Alice", storeId: "store_A" },
      process.env.JWT_SECRET as string
    );

    const decoded = service.verifyAccessToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded.id).toBe("owner_1");
    expect(decoded.storeId).toBe("store_A");
  });

  it("returns null for a token signed with a different secret (forged token)", () => {
    const forged = jwt.sign(
      { id: "attacker", phoneNumber: "0", name: "Eve", storeId: "store_B" },
      "wrong-secret"
    );

    expect(service.verifyAccessToken(forged)).toBeNull();
  });

  it("returns null for garbage input", () => {
    expect(service.verifyAccessToken("not-a-jwt")).toBeNull();
  });
});

describe("StoreOwnerService.login", () => {
  // StoreOwnerService talks to a module-level repository singleton rather
  // than an instance field, so it is stubbed via the repository's
  // prototype instead of replacing a property on the service instance.
  let findSpy: any;

  beforeEach(() => {
    findSpy = jest.spyOn(
      StoreOwnerRepository.prototype,
      "findByPhoneNumberWithPassword"
    );
  });

  afterEach(() => {
    findSpy.mockRestore();
  });

  it("rejects login for an unknown phone number", async () => {
    findSpy.mockResolvedValue(null);
    const service = createService();

    await expect(service.login("12345678", "password")).rejects.toThrow(
      "Invalid credentials"
    );
  });
});
