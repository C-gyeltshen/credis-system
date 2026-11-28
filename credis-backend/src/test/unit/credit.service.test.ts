import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { CreditService } from "../../services/credit.service.js";

// These tests exercise the store-ownership checks added to CreditService:
// a store owner must never be able to read, update, or delete a credit
// transaction (or a customer's transactions) that belongs to another store,
// even if they know/guess the id. We stub the repositories directly on the
// instantiated service rather than mocking modules, since the repositories
// are constructed from a real (but unconnected) Prisma client.
function createService(): any {
  const service: any = new CreditService();
  service.repository = {
    findById: jest.fn(),
    findByCustomerId: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };
  service.customerRepository = {
    findById: jest.fn(),
  };
  service.storeRepository = {
    findById: jest.fn(),
  };
  return service;
}

describe("CreditService authorization", () => {
  let service: ReturnType<typeof createService>;

  beforeEach(() => {
    service = createService();
  });

  it("getCredit returns the credit when it belongs to the requesting store", async () => {
    service.repository.findById.mockResolvedValue({
      id: "credit_1",
      storeId: "store_A",
    });

    const credit = await service.getCredit("credit_1", "store_A");
    expect(credit).toEqual({ id: "credit_1", storeId: "store_A" });
  });

  it("getCredit hides a credit that belongs to a different store", async () => {
    service.repository.findById.mockResolvedValue({
      id: "credit_1",
      storeId: "store_A",
    });

    await expect(
      service.getCredit("credit_1", "store_B")
    ).rejects.toThrow("Credit transaction not found");
  });

  it("getCredit throws when the credit does not exist at all", async () => {
    service.repository.findById.mockResolvedValue(null);

    await expect(
      service.getCredit("missing", "store_A")
    ).rejects.toThrow("Credit transaction not found");
  });

  it("deleteCredit refuses to delete a credit owned by another store", async () => {
    service.repository.findById.mockResolvedValue({
      id: "credit_1",
      storeId: "store_A",
    });

    await expect(
      service.deleteCredit("credit_1", "store_B")
    ).rejects.toThrow("Credit transaction not found");
    expect(service.repository.delete).not.toHaveBeenCalled();
  });

  it("deleteCredit deletes a credit owned by the requesting store", async () => {
    service.repository.findById.mockResolvedValue({
      id: "credit_1",
      storeId: "store_A",
    });
    service.repository.delete.mockResolvedValue(undefined);

    const result = await service.deleteCredit("credit_1", "store_A");
    expect(result.message).toBe("Credit transaction deleted successfully");
    expect(service.repository.delete).toHaveBeenCalledWith("credit_1");
  });

  it("updateCredit refuses to update a credit owned by another store", async () => {
    service.repository.findById.mockResolvedValue({
      id: "credit_1",
      storeId: "store_A",
    });

    await expect(
      service.updateCredit("credit_1", { amount: 10 }, "store_B")
    ).rejects.toThrow("Credit transaction not found");
    expect(service.repository.update).not.toHaveBeenCalled();
  });

  it("getCustomerCredits hides a customer that belongs to another store", async () => {
    service.customerRepository.findById.mockResolvedValue({
      id: "cust_1",
      storeId: "store_A",
    });

    await expect(
      service.getCustomerCredits("cust_1", "store_B")
    ).rejects.toThrow("Customer not found");
    expect(service.repository.findByCustomerId).not.toHaveBeenCalled();
  });

  it("getCustomerCredits returns transactions for a customer in the requesting store", async () => {
    service.customerRepository.findById.mockResolvedValue({
      id: "cust_1",
      storeId: "store_A",
    });
    service.repository.findByCustomerId.mockResolvedValue([{ id: "c1" }]);

    const result = await service.getCustomerCredits("cust_1", "store_A");
    expect(result).toEqual([{ id: "c1" }]);
  });
});

describe("CreditService.createCredit business rules", () => {
  let service: ReturnType<typeof createService>;

  beforeEach(() => {
    service = createService();
  });

  it("rejects a credit for a customer that does not belong to the given store", async () => {
    service.customerRepository.findById.mockResolvedValue({
      id: "cust_1",
      storeId: "store_A",
      isActive: true,
    });
    service.storeRepository.findById.mockResolvedValue({ id: "store_B" });

    await expect(
      service.createCredit({
        customer_id: "cust_1",
        store_id: "store_B",
        amount: 100,
        transaction_type: "credit_given",
      })
    ).rejects.toThrow("Customer does not belong to this store");
  });

  it("rejects a non-positive amount", async () => {
    service.customerRepository.findById.mockResolvedValue({
      id: "cust_1",
      storeId: "store_A",
      isActive: true,
    });
    service.storeRepository.findById.mockResolvedValue({ id: "store_A" });

    await expect(
      service.createCredit({
        customer_id: "cust_1",
        store_id: "store_A",
        amount: 0,
        transaction_type: "credit_given",
      })
    ).rejects.toThrow("Amount must be greater than zero");
  });
});
