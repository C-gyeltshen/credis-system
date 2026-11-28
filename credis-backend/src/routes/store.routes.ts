import { Hono } from "hono";
import { StoreController } from "../controllers/store.controller.js";
import { createStoreSchema } from "../validators/store.validator.js";
import { validate } from "../middlewares/validation.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const storeRoutes = new Hono();
const controller = new StoreController();

// POST /api/stores - Create new store
// Left unauthenticated: this is the signup-time bootstrap step (a store
// must exist before its first owner can register and obtain a token).
storeRoutes.post("/", validate(createStoreSchema), controller.createStore);

// Every other store route requires an authenticated store owner, and the
// store acted on is always the one from their token - never the URL.

// GET /api/stores/:id - Get store by ID
storeRoutes.get("/:id", authMiddleware, controller.getStore);

// GET /api/stores - Get all stores
storeRoutes.get("/", authMiddleware, controller.getAllStores);

// PUT /api/stores/:id - Update store
storeRoutes.put("/:id", authMiddleware, controller.updateStore);

// DELETE /api/stores/:id - Delete store
storeRoutes.delete("/:id", authMiddleware, controller.deleteStore);

// GET /api/stores/:id/customers - Get store with customers
storeRoutes.get(
  "/:id/customers",
  authMiddleware,
  controller.getStoreWithCustomers
);

// GET /api/stores/:id/owners - Get store with owners
storeRoutes.get("/:id/owners", authMiddleware, controller.getStoreWithOwners);

export default storeRoutes;
