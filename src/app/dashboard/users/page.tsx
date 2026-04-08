import { userService } from "@/services/user.service";
import UsersView from "@/components/dashboard/users/UsersView";
import { User, UserRole } from "@/types";

type UsersPageData = {
  content: User[];
  totalPages: number;
};

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const roleOptions: Array<UserRole | "ALL"> = ["ALL", "ADMIN", "MANAGER", "WORKER"];

export default async function UsersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = typeof params.page === "string" ? parseInt(params.page, 10) || 0 : 0;
  const query = typeof params.query === "string" ? params.query : undefined;
  const tab = typeof params.tab === "string" && params.tab === "deleted" ? "deleted" : "active";
  const rawRole = typeof params.role === "string" ? params.role : "ALL";
  const selectedRole = roleOptions.includes(rawRole as UserRole | "ALL")
    ? (rawRole as UserRole | "ALL")
    : "ALL";

  let errorMessage: string | undefined;
  let data: UsersPageData = { content: [], totalPages: 1 };

  try {
    if (tab === "deleted") {
      data = await userService.getDeletedUsers(page);
    } else if (query) {
      data = await userService.searchUsers(
        query,
        page,
        10,
        "dateCreated,desc",
        selectedRole === "ALL" ? undefined : selectedRole,
      );
    } else if (selectedRole !== "ALL") {
      data = await userService.getUsersByRole(selectedRole, page);
    } else {
      data = await userService.getUsers(page);
    }
  } catch (error) {
    errorMessage = error instanceof Error ? error.message : "Could not load users.";
  }

  return (
    <UsersView
      initialUsers={data.content}
      totalPages={data.totalPages}
      currentPage={page}
      selectedRole={selectedRole}
      activeTab={tab}
      errorMessage={errorMessage}
    />
  );
}
