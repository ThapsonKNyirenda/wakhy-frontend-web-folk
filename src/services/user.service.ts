import { serverFetch } from "./api-client";
import { Page, User, UserRole, UserStatistics } from "@/types";

export const userService = {
  getUsers: async (page = 0, size = 10, sort = "dateCreated,desc") => {
    return serverFetch<Page<User>>(
      `/api/v1/users?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  searchUsers: async (
    query: string,
    page = 0,
    size = 10,
    sort = "dateCreated,desc",
    role?: UserRole,
  ) => {
    const roleQuery = role ? `&role=${encodeURIComponent(role)}` : "";

    return serverFetch<Page<User>>(
      `/api/v1/users/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}&sort=${sort}${roleQuery}`,
    );
  },

  getUsersByRole: async (
    role: UserRole,
    page = 0,
    size = 10,
    sort = "dateCreated,desc",
  ) => {
    return serverFetch<Page<User>>(
      `/api/v1/users/role/${encodeURIComponent(role)}?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getDeletedUsers: async (page = 0, size = 10, sort = "dateDeleted,desc") => {
    return serverFetch<Page<User>>(
      `/api/v1/users/deleted?page=${page}&size=${size}&sort=${sort}`,
    );
  },

  getUserById: async (id: string) => {
    return serverFetch<User>(`/api/v1/users/${id}`);
  },

  getUserProfile: async () => {
    return serverFetch<User>(`/api/v1/users/profile`);
  },

  getUserStatistics: async () => {
    return serverFetch<UserStatistics>("/api/v1/users/statistics");
  },
};
