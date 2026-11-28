import { describe, it, expect } from "@jest/globals";
import {
  createCreditSchema,
  updateCreditSchema,
} from "../../validators/credit.validator.js";

describe("createCreditSchema", () => {
  const validBase = {
    customer_id: "11111111-1111-4111-8111-111111111111",
    store_id: "22222222-2222-4222-8222-222222222222",
    amount: 100,
    transaction_type: "credit_given" as const,
  };

  it("accepts a valid credit_given payload", () => {
    const result = createCreditSchema.safeParse(validBase);
    expect(result.success).toBe(true);
  });

  it("rejects a non-uuid store_id", () => {
    const result = createCreditSchema.safeParse({
      ...validBase,
      store_id: "not-a-uuid",
    });
    expect(result.success).toBe(false);
  });

  it("rejects amount <= 0", () => {
    const result = createCreditSchema.safeParse({ ...validBase, amount: 0 });
    expect(result.success).toBe(false);
  });

  it("requires journal_number for payment_received", () => {
    const result = createCreditSchema.safeParse({
      ...validBase,
      transaction_type: "payment_received",
    });
    expect(result.success).toBe(false);
  });

  it("accepts payment_received with a journal_number", () => {
    const result = createCreditSchema.safeParse({
      ...validBase,
      transaction_type: "payment_received",
      journal_number: "JN-001",
    });
    expect(result.success).toBe(true);
  });
});

describe("updateCreditSchema", () => {
  it("accepts a partial update", () => {
    const result = updateCreditSchema.safeParse({ amount: 50 });
    expect(result.success).toBe(true);
  });

  it("rejects a negative amount", () => {
    const result = updateCreditSchema.safeParse({ amount: -5 });
    expect(result.success).toBe(false);
  });
});
