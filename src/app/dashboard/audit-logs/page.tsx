import { auditService } from "@/services/audit.service";
import AuditLogsView from "@/components/dashboard/audit-logs/AuditLogsView";
import { AuditLog } from "@/types";

type AuditPageData = {
  content: AuditLog[];
  totalPages: number;
};

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function AuditLogsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = typeof params.page === 'string' ? parseInt(params.page) : 0;
  const query = typeof params.query === 'string' ? params.query : undefined;

  let errorMessage: string | undefined;
  let data: AuditPageData = { content: [], totalPages: 1 };

  try {
    if (query) {
      data = await auditService.searchAuditLogs(query, page);
    } else {
      data = await auditService.getAuditLogs(page);
    }
  } catch (error) {
    errorMessage = error instanceof Error ? error.message : "Could not load audit logs.";
  }

  return (
    <AuditLogsView
      initialLogs={data.content}
      totalPages={data.totalPages}
      currentPage={page}
      errorMessage={errorMessage}
    />
  );
}
