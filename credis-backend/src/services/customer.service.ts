import { CustomerRepository } from "../repositories/customer.repository.js";
import { CustomerBalanceRepository } from "../repositories/customerBalance.repository.js";
import type { CreateCustomerInput } from "../types/customer.types.js";

export class CustomerService {
  private readonly repository: CustomerRepository;
  private readonly balanceRepository: CustomerBalanceRepository;

  constructor() {
    this.repository = new CustomerRepository();
    this.balanceRepository = new CustomerBalanceRepository();
  }

  async createCustomer(data: CreateCustomerInput) {
    // Business logic: Check if customer already exists
    const existingCustomer = await this.repository.findByPhoneNumber(data.storeId, data.phone_number );

    if (existingCustomer) {
      throw new Error("Customer with this email already exists");
    }

    // Create customer
    const customer = await this.repository.create(data, data.storeId);

    return customer;
  }

  async getCustomer(id: string, storeId?: string) {
    const customer = await this.repository.findById(id);

    if (!customer || (storeId && customer.storeId !== storeId)) {
      throw new Error("Customer not found");
    }

    return customer;
  }

  async getAllCustomers(storeId: string) {
    return await this.repository.findAll(storeId);
  }

  async getCustomersWithOverduePayments(days: number, storeId: string) {
    return await this.balanceRepository.findCustomersWithOverduePayments(
      days,
      storeId
    );
  }
}
