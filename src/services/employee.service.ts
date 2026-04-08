import { serverFetch } from "./api-client";
import { Employee, EmployeeStatistics, Page } from "@/types";

type EmployeeListItem = Pick<Employee, "id" | "fullName" | "employeeNumber">;

export const employeeService = {
  getEmployees: async (page = 0, size = 10, sort = "employeeNumber,asc") => {
    return serverFetch<Page<Employee>>(
      `/api/v1/employees?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getEmployeesList: async () => {
    return serverFetch<EmployeeListItem[]>("/api/v1/employees/list");
  },

  searchEmployees: async (
    query: string,
    page = 0,
    size = 10,
    sort = "employeeNumber,asc",
  ) => {
    return serverFetch<Page<Employee>>(
      `/api/v1/employees/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getEmployeeById: async (id: string) => {
    return serverFetch<Employee>(`/api/v1/employees/${id}`);
  },

  getEmployeeStatistics: async () => {
    return serverFetch<EmployeeStatistics>("/api/v1/employees/statistics");
  },
};
