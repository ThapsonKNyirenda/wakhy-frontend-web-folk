import { serverFetch } from "./api-client";
import { Page, SalaryBand } from "@/types";

type SalaryBandListItem = Pick<SalaryBand, "id" | "name">;

export const salaryBandService = {
  getSalaryBands: async (page = 0, size = 10, sort = "code,asc") => {
    return serverFetch<Page<SalaryBand>>(
      `/api/v1/salary-bands?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getSalaryBandsList: async () => {
    return serverFetch<SalaryBandListItem[]>("/api/v1/salary-bands/list");
  },

  searchSalaryBands: async (
    query: string,
    page = 0,
    size = 10,
    sort = "code,asc",
  ) => {
    return serverFetch<Page<SalaryBand>>(
      `/api/v1/salary-bands/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}&sort=${sort}`,
    );
  },
};
