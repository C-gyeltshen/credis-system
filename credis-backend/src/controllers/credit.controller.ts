import type { Context } from "hono";
import { CreditService } from "../services/credit.service.js";
import type {
  CreateCreditInput,
  UpdateCreditInput,
  CreditTransactionFilters,
} from "../types/credit.types.js";

export class CreditController {
  private readonly service: CreditService;

  constructor() {
    this.service = new CreditService();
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

  createCredit = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const body = await c.req.json<CreateCreditInput>();

      const credit = await this.service.createCredit({
        ...body,
        store_id: storeId,
      });

      return c.json(
        {
          success: true,
          message: "Credit transaction created successfully",
          data: credit,
        },
        201
      );
    } catch (error: any) {
      return c.json(
        {
          success: false,
          message: error.message || "Failed to create credit transaction",
        },
        400
      );
    }
  };

  getCredit = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const id = c.req.param("id");
      const credit = await this.service.getCredit(id, storeId);

      return c.json(
        {
          success: true,
          data: credit,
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

  getAllCredits = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const credits = await this.service.getStoreCredits(storeId);

      return c.json(
        {
          success: true,
          data: credits,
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

  getCustomerCredits = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const customerId = c.req.param("customerId");
      const credits = await this.service.getCustomerCredits(
        customerId,
        storeId
      );

      return c.json(
        {
          success: true,
          data: credits,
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

  getStoreCredits = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const credits = await this.service.getStoreCredits(storeId);

      return c.json(
        {
          success: true,
          data: credits,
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

  getCreditsByFilters = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const query = c.req.query();

      // Parse query parameters. store_id is always the caller's own store -
      // it is never taken from the query string.
      const filters: CreditTransactionFilters = {
        store_id: storeId,
        ...(query.customer_id && { customer_id: query.customer_id }),
        ...(query.transaction_type && {
          transaction_type: query.transaction_type as
            | "credit_given"
            | "payment_received",
        }),
        ...(query.start_date && { start_date: new Date(query.start_date) }),
        ...(query.end_date && { end_date: new Date(query.end_date) }),
        ...(query.min_amount && {
          min_amount: Number.parseFloat(query.min_amount),
        }),
        ...(query.max_amount && {
          max_amount: Number.parseFloat(query.max_amount),
        }),
      };

      const credits = await this.service.getCreditsByFilters(filters);

      return c.json(
        {
          success: true,
          data: credits,
        },
        200
      );
    } catch (error: any) {
      return c.json(
        {
          success: false,
          message: error.message,
        },
        400
      );
    }
  };

  updateCredit = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const id = c.req.param("id");
      const body = await c.req.json<UpdateCreditInput>();

      const credit = await this.service.updateCredit(id, body, storeId);

      return c.json(
        {
          success: true,
          message: "Credit transaction updated successfully",
          data: credit,
        },
        200
      );
    } catch (error: any) {
      return c.json(
        {
          success: false,
          message: error.message || "Failed to update credit transaction",
        },
        400
      );
    }
  };

  deleteCredit = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const id = c.req.param("id");
      const result = await this.service.deleteCredit(id, storeId);

      return c.json(
        {
          success: true,
          message: result.message,
        },
        200
      );
    } catch (error: any) {
      return c.json(
        {
          success: false,
          message: error.message || "Failed to delete credit transaction",
        },
        400
      );
    }
  };

  getCustomerSummary = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const customerId = c.req.param("customerId");

      const summary = await this.service.getCustomerSummary(
        customerId,
        storeId
      );

      return c.json(
        {
          success: true,
          data: summary,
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

  getStoreSummary = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const summary = await this.service.getStoreSummary(storeId);

      return c.json(
        {
          success: true,
          data: summary,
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

  getRecentTransactions = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const limitQuery = c.req.query("limit");
      const limit = limitQuery ? Number.parseInt(limitQuery, 10) : 10;

      const transactions = await this.service.getRecentTransactions(
        limit,
        storeId
      );

      return c.json(
        {
          success: true,
          data: transactions,
        },
        200
      );
    } catch (error: any) {
      return c.json(
        {
          success: false,
          message: error.message,
        },
        400
      );
    }
  };

  getTransactionsByDateRange = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const startDateQuery = c.req.query("start_date");
      const endDateQuery = c.req.query("end_date");

      if (!startDateQuery || !endDateQuery) {
        return c.json(
          {
            success: false,
            message: "start_date and end_date query parameters are required",
          },
          400
        );
      }

      const startDate = new Date(startDateQuery);
      const endDate = new Date(endDateQuery);

      const transactions = await this.service.getTransactionsByDateRange(
        startDate,
        endDate,
        storeId
      );

      return c.json(
        {
          success: true,
          data: transactions,
        },
        200
      );
    } catch (error: any) {
      return c.json(
        {
          success: false,
          message: error.message,
        },
        400
      );
    }
  };

  getCustomersWithOutstandingBalance = async (c: Context) => {
    try {
      const storeId = this.getStoreId(c);
      if (!storeId) return this.noStoreResponse(c);

      const limitParam = c.req.query("limit");
      const limit = limitParam ? parseInt(limitParam, 10) : undefined;

      const customers = await this.service.getCustomersWithOutstandingBalance(
        storeId,
        limit
      );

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
        404
      );
    }
  };
}
