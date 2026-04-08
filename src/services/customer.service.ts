import { serverFetch } from "./api-client";
import { Customer, Page } from "@/types";

type CustomerListItem = Pick<Customer, "id" | "fullName">;

export const customerService = {
  getCustomers: async (page = 0, size = 10, sort = "dateCreated,desc") => {
    return serverFetch<Page<Customer>>(
      `/api/v1/customers?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  searchCustomers: async (
    query: string,
    page = 0,
    size = 10,
    sort = "dateCreated,desc",
  ) => {
    return serverFetch<Page<Customer>>(
      `/api/v1/customers/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getCustomerById: async (id: string) => {
    return serverFetch<Customer>(`/api/v1/customers/${id}`);
  },

  getCustomersList: async () => {
    return serverFetch<CustomerListItem[]>("/api/v1/customers/list");
  },
};
