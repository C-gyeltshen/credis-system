import { Hono } from "hono";
import { CustomerController } from "../controllers/customer.controller.js";
import { createCustomerSchema } from "../validators/customer.validator.js";
import { validate } from "../middlewares/validation.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const customerRoutes = new Hono();
const controller = new CustomerController();

// All customer routes require an authenticated store owner, and every store
// scope is derived from their token - never from the URL or query string.
customerRoutes.use("*", authMiddleware);

// POST /api/customers - Create new customer
customerRoutes.post(
  "/",
  validate(createCustomerSchema),
  controller.createCustomer
);

// GET /api/customers/overdue?days=30 - Get customers with overdue payments
customerRoutes.get("/overdue", controller.getCustomersWithOverduePayments);

// GET /api/customers/:id - Get customer by ID
customerRoutes.get("/:id", controller.getCustomer);

// GET /api/customers - Get all customers
customerRoutes.get("/", controller.getAllCustomers);

export default customerRoutes;
