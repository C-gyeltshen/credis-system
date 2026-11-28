import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { StoreService } from "../../services/store.service.js";

function createService(): any {
  const service: any = new StoreService();
  service.repository = {
    findById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };
  return service;
}

describe("StoreService", () => {
  let service: any;

  beforeEach(() => {
    service = createService();
  });

  it("getStore throws when the store does not exist", async () => {
    service.repository.findById.mockResolvedValue(null);

    await expect(service.getStore("store_A")).rejects.toThrow(
      "Store not found"
    );
  });

  it("getStore returns the store when it exists", async () => {
    service.repository.findById.mockResolvedValue({ id: "store_A" });

    const store = await service.getStore("store_A");
    expect(store).toEqual({ id: "store_A" });
  });

  it("deleteStore refuses to delete a store that does not exist", async () => {
    service.repository.findById.mockResolvedValue(null);

    await expect(service.deleteStore("store_A")).rejects.toThrow(
      "Store not found"
    );
    expect(service.repository.delete).not.toHaveBeenCalled();
  });

  it("updateStore updates an existing store", async () => {
    service.repository.findById.mockResolvedValue({ id: "store_A" });
    service.repository.update.mockResolvedValue({
      id: "store_A",
      name: "New Name",
    });

    const updated = await service.updateStore("store_A", {
      name: "New Name",
    });
    expect(updated.name).toBe("New Name");
    expect(service.repository.update).toHaveBeenCalledWith("store_A", {
      name: "New Name",
    });
  });
});
