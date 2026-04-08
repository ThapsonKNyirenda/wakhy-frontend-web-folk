import { serverFetch } from "./api-client";
import { EmployeeAdjustment, Page, PayrollPreview, PayrollRule } from "@/types";

export const payrollService = {
  getPayrollRules: async (page = 0, size = 10, sort = "code,asc") => {
    return serverFetch<Page<PayrollRule>>(
      `/api/v1/payroll/rules?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  searchPayrollRules: async (
    query: string,
    page = 0,
    size = 10,
    sort = "code,asc",
  ) => {
    return serverFetch<Page<PayrollRule>>(
      `/api/v1/payroll/rules/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getEmployeeAdjustments: async (
    page = 0,
    size = 10,
    sort = "dateCreated,desc",
    employeeId?: string,
  ) => {
    const employeeParam = employeeId
      ? `&employeeId=${encodeURIComponent(employeeId)}`
      : "";

    return serverFetch<Page<EmployeeAdjustment>>(
      `/api/v1/payroll/adjustments?page=${page}&size=${size}&sort=${sort}${employeeParam}`,
    );
  },

  searchEmployeeAdjustments: async (
    query: string,
    page = 0,
    size = 10,
    sort = "dateCreated,desc",
    employeeId?: string,
  ) => {
    const employeeParam = employeeId
      ? `&employeeId=${encodeURIComponent(employeeId)}`
      : "";

    return serverFetch<Page<EmployeeAdjustment>>(
      `/api/v1/payroll/adjustments/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}&sort=${sort}${employeeParam}`,
    );
  },

  previewPayroll: async (employeeId: string) => {
    return serverFetch<PayrollPreview>(
      `/api/v1/payroll/preview?employeeId=${encodeURIComponent(employeeId)}`,
    );
  },
};
