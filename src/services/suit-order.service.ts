import { serverFetch } from "./api-client";
import { OrderStatus, Page, SuitOrder, SuitOrderStatistics } from "@/types";

export const suitOrderService = {
  getOrders: async (page = 0, size = 20, sort = "dateCreated,desc") => {
    return serverFetch<Page<SuitOrder>>(
      `/api/v1/suit-orders?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getOrderById: async (id: string) => {
    return serverFetch<SuitOrder>(`/api/v1/suit-orders/${id}`);
  },

  getOrderByNumber: async (orderNumber: string) => {
    return serverFetch<SuitOrder>(
      `/api/v1/suit-orders/number/${encodeURIComponent(orderNumber)}`,
    );
  },

  getOrdersByStatus: async (
    status: OrderStatus,
    page = 0,
    size = 20,
    sort = "dateCreated,desc",
  ) => {
    return serverFetch<Page<SuitOrder>>(
      `/api/v1/suit-orders/status/${encodeURIComponent(status)}?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getOrdersByCustomer: async (
    customerId: string,
    page = 0,
    size = 20,
    sort = "dateCreated,desc",
  ) => {
    return serverFetch<Page<SuitOrder>>(
      `/api/v1/suit-orders/customer/${customerId}?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getOrdersByEmployee: async (
    employeeId: string,
    page = 0,
    size = 20,
    sort = "dateCreated,desc",
  ) => {
    return serverFetch<Page<SuitOrder>>(
      `/api/v1/suit-orders/employee/${employeeId}?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getOrderStatistics: async () => {
    return serverFetch<SuitOrderStatistics>("/api/v1/suit-orders/statistics");
  },
};
