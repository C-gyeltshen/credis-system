import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { CustomerService } from "../../services/customer.service.js";

function createService(): any {
  const service: any = new CustomerService();
  service.repository = {
    findById: jest.fn(),
    findAll: jest.fn(),
    findByPhoneNumber: jest.fn(),
    create: jest.fn(),
  };
  service.balanceRepository = {
    findCustomersWithOverduePayments: jest.fn(),
  };
  return service;
}

describe("CustomerService authorization", () => {
  let service: any;

  beforeEach(() => {
    service = createService();
  });

  it("getCustomer hides a customer that belongs to a different store", async () => {
    service.repository.findById.mockResolvedValue({
      id: "cust_1",
      storeId: "store_A",
    });

    await expect(service.getCustomer("cust_1", "store_B")).rejects.toThrow(
      "Customer not found"
    );
  });

  it("getCustomer returns a customer that belongs to the requesting store", async () => {
    service.repository.findById.mockResolvedValue({
      id: "cust_1",
      storeId: "store_A",
    });

    const customer = await service.getCustomer("cust_1", "store_A");
    expect(customer).toEqual({ id: "cust_1", storeId: "store_A" });
  });

  it("getAllCustomers only queries customers scoped to the given store", async () => {
    service.repository.findAll.mockResolvedValue([]);

    await service.getAllCustomers("store_A");
    expect(service.repository.findAll).toHaveBeenCalledWith("store_A");
  });
});

describe("CustomerService.createCustomer business rules", () => {
  let service: any;

  beforeEach(() => {
    service = createService();
  });

  it("rejects a duplicate phone number within the same store", async () => {
    service.repository.findByPhoneNumber.mockResolvedValue({ id: "existing" });

    await expect(
      service.createCustomer({
        storeId: "store_A",
        name: "Alice",
        phone_number: "12345678",
      })
    ).rejects.toThrow("Customer with this email already exists");
    expect(service.repository.create).not.toHaveBeenCalled();
  });

  it("creates the customer under the given store when no duplicate exists", async () => {
    service.repository.findByPhoneNumber.mockResolvedValue(null);
    service.repository.create.mockResolvedValue({ id: "new_cust" });

    const customer = await service.createCustomer({
      storeId: "store_A",
      name: "Alice",
      phone_number: "12345678",
    });

    expect(customer).toEqual({ id: "new_cust" });
    expect(service.repository.create).toHaveBeenCalledWith(
      { storeId: "store_A", name: "Alice", phone_number: "12345678" },
      "store_A"
    );
  });
});
