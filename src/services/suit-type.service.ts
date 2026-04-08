import { serverFetch } from "./api-client";
import { Page, SuitType } from "@/types";

export const suitTypeService = {
  getSuitTypes: async (page = 0, size = 20, sort = "name,asc") => {
    return serverFetch<Page<SuitType>>(
      `/api/v1/suit-types?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getSuitTypesList: async () => {
    return serverFetch<SuitType[]>("/api/v1/suit-types/list");
  },

  getSuitTypeById: async (id: string) => {
    return serverFetch<SuitType>(`/api/v1/suit-types/${id}`);
  },
};
