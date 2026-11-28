import type { Context } from "hono";
import { CustomerService } from "../services/customer.service.js";
import type { CreateCustomerInput } from "../types/customer.types.js";

export class CustomerController {
  private readonly service: CustomerService;

  constructor() {
    this.service = new CustomerService();
  }

  // The store a caller may act on always comes from their verified token,
  // never from a client-supplied URL param, query string, or body field.
  private getStoreId(c: Context): string | null {
    const user = c.get("user") as { storeId?: string | null } | undefined;
    return user?.storeId ?? null;
  }

  private noStoreResponse(c: Context) {
    return c.json(
      { success: false, message: "No store associated with this account" },
      403
    );
  }

  createCustomer = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const body = await c.req.json<CreateCustomerInput>();

      const customer = await this.service.createCustomer({
        ...body,
        storeId,
      });

      return c.json(
        {
          success: true,
          message: "Customer created successfully",
          data: customer,
        },
        201
      );
    } catch (error: any) {
      return c.json(
        {
          success: false,
          message: error.message || "Failed to create customer",
        },
        400
      );
    }
  };

  getCustomer = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const id = c.req.param("id");
      const customer = await this.service.getCustomer(id, storeId);

      return c.json(
        {
          success: true,
          data: customer,
        },
        200
      );
    } catch (error: any) {
      return c.json(
        {
          success: false,
          message: error.message,
        },
        404
      );
    }
  };

  getAllCustomers = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const customers = await this.service.getAllCustomers(storeId);

      return c.json(
        {
          success: true,
          data: customers,
        },
        200
      );
    } catch (error: any) {
      return c.json(
        {
          success: false,
          message: error.message,
        },
        500
      );
    }
  };

  getCustomersWithOverduePayments = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const daysParam = c.req.query("days");
      const days = daysParam ? Number.parseInt(daysParam, 10) : 30;
      if (Number.isNaN(days) || days < 0) {
        return c.json(
          { success: false, message: "Invalid days parameter" },
          400
        );
      }
      const customers = await this.service.getCustomersWithOverduePayments(
        days,
        storeId
      );
      return c.json({ success: true, data: customers }, 200);
    } catch (error: any) {
      return c.json({ success: false, message: error.message }, 500);
    }
  };
}
