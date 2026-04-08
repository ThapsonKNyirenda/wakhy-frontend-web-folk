import { serverFetch } from "./api-client";
import { Job, Page } from "@/types";

type JobListItem = Pick<Job, "id" | "title">;

export const jobService = {
  getJobs: async (page = 0, size = 10, sort = "title,asc") => {
    return serverFetch<Page<Job>>(
      `/api/v1/jobs?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getJobsList: async () => {
    return serverFetch<JobListItem[]>("/api/v1/jobs/list");
  },

  searchJobs: async (
    query: string,
    page = 0,
    size = 10,
    sort = "title,asc",
  ) => {
    return serverFetch<Page<Job>>(
      `/api/v1/jobs/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}&sort=${sort}`,
    );
  },
};
