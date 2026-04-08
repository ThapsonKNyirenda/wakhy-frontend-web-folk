import { serverFetch } from "./api-client";
import { MaterialCategory, MaterialItem, Page } from "@/types";

export const materialItemService = {
  getMaterialItems: async (page = 0, size = 20, sort = "name,asc") => {
    return serverFetch<Page<MaterialItem>>(
      `/api/v1/material-items?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getMaterialItemsList: async () => {
    return serverFetch<MaterialItem[]>("/api/v1/material-items/list");
  },

  getMaterialItemById: async (id: string) => {
    return serverFetch<MaterialItem>(`/api/v1/material-items/${id}`);
  },

  getMaterialItemsByCategory: async (category: MaterialCategory) => {
    return serverFetch<MaterialItem[]>(
      `/api/v1/material-items/category/${encodeURIComponent(category)}`,
    );
  },

  searchMaterialItems: async (
    query: string,
    page = 0,
    size = 20,
    sort = "name,asc",
  ) => {
    return serverFetch<Page<MaterialItem>>(
      `/api/v1/material-items/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}&sort=${sort}`,
    );
  },
};
