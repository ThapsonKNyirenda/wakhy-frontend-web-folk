import { serverFetch } from "./api-client";
import { AuditLog, Page } from "@/types";

export const auditService = {
  getAuditLogs: async (page = 0, size = 20, sort = "timestamp,desc") => {
    return serverFetch<Page<AuditLog>>(
      `/api/v1/audit?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  searchAuditLogs: async (
    query: string,
    page = 0,
    size = 20,
    sort = "timestamp,desc",
  ) => {
    return serverFetch<Page<AuditLog>>(
      `/api/v1/audit/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getByAction: async (
    action: string,
    page = 0,
    size = 20,
    sort = "timestamp,desc",
  ) => {
    return serverFetch<Page<AuditLog>>(
      `/api/v1/audit/action/${action}?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getByEntity: async (
    entityName: string,
    page = 0,
    size = 20,
    sort = "timestamp,desc",
  ) => {
    return serverFetch<Page<AuditLog>>(
      `/api/v1/audit/entity/${entityName}?page=${page}&size=${size}&sort=${sort}`,
    );
  },
};
