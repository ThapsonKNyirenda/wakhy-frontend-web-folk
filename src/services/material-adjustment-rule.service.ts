import { serverFetch } from "./api-client";
import { AdjustmentRule, Page } from "@/types";

export const materialAdjustmentRuleService = {
  getRules: async (page = 0, size = 20, sort = "priority,asc") => {
    return serverFetch<Page<AdjustmentRule>>(
      `/api/v1/adjustment-rules?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getRuleById: async (id: string) => {
    return serverFetch<AdjustmentRule>(`/api/v1/adjustment-rules/${id}`);
  },

  getRulesByComponent: async (componentId: string) => {
    return serverFetch<AdjustmentRule[]>(
      `/api/v1/adjustment-rules/component/${componentId}`,
    );
  },

  getRulesByComponentAndMaterial: async (
    componentId: string,
    materialId: string,
  ) => {
    return serverFetch<AdjustmentRule[]>(
      `/api/v1/adjustment-rules/component/${componentId}/material/${materialId}`,
    );
  },
};
