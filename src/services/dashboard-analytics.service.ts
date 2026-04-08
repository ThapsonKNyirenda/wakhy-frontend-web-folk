import { serverFetch } from "./api-client";
import { DashboardAnalyticsResponse, DashboardAnalyticsSection } from "@/types";

type DashboardAnalyticsOptions = {
  include?: DashboardAnalyticsSection[];
  recentAuditLimit?: number;
};

const buildQuery = (options?: DashboardAnalyticsOptions) => {
  if (!options) {
    return "";
  }

  const params = new URLSearchParams();

  if (Array.isArray(options.include)) {
    for (const section of options.include) {
      params.append("include", section);
    }
  }

  if (
    typeof options.recentAuditLimit === "number" &&
    Number.isFinite(options.recentAuditLimit)
  ) {
    params.set("recentAuditLimit", String(options.recentAuditLimit));
  }

  const query = params.toString();
  return query ? `?${query}` : "";
};

export const dashboardAnalyticsService = {
  getDashboardAnalytics: async (options?: DashboardAnalyticsOptions) => {
    return serverFetch<DashboardAnalyticsResponse>(
      `/api/v1/dashboard/analytics${buildQuery(options)}`,
    );
  },
};
