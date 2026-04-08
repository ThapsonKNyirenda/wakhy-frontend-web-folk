import { dashboardAnalyticsService } from "@/services/dashboard-analytics.service";
import OverviewView from "@/components/dashboard/OverviewView";
import {
  DashboardAnalyticsResponse,
  DashboardAnalyticsSection,
  EmployeeStatistics,
  UserStatistics,
} from "@/types";

interface DashboardAnalytics {
  totalCustomers: number;
  totalJobs: number;
  totalSalaryBands: number;
  totalMaterialItems: number;
  totalAdjustmentRules: number;
  totalSuitTypes: number;
  totalSuitOrders: number;
  totalAuditEvents: number;
  auditActions: {
    create: number;
    update: number;
    delete: number;
    restore: number;
  };
  recentAuditEvents: OverviewAuditEvent[];
}

interface OverviewAuditEvent {
  id: string;
  action: "CREATE" | "UPDATE" | "DELETE" | "RESTORE";
  entityName: string;
  summary: string;
  performedByName: string;
  timestamp: string;
}

type DashboardPageSearchParams = {
  include?: string | string[];
  recentAuditLimit?: string;
};

const supportedSections: DashboardAnalyticsSection[] = [
  "OVERVIEW",
  "USERS",
  "EMPLOYEES",
  "ORDERS",
  "AUDIT",
  "RECENT_AUDIT_EVENTS",
];

const parseIncludeSections = (value: string | string[] | undefined): DashboardAnalyticsSection[] | undefined => {
  if (!value) {
    return undefined;
  }

  const rawSections = Array.isArray(value)
    ? value
    : value.split(",").map((item) => item.trim());

  const normalized = rawSections
    .map((item) => item.toUpperCase())
    .filter((item): item is DashboardAnalyticsSection => supportedSections.includes(item as DashboardAnalyticsSection));

  return normalized.length ? Array.from(new Set(normalized)) : undefined;
};

const parseAuditLimit = (value: string | undefined) => {
  if (!value) {
    return 5;
  }

  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) {
    return 5;
  }

  return Math.max(1, Math.min(parsed, 30));
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: DashboardPageSearchParams;
}) {
  let loadError: string | undefined;
  let userStats: UserStatistics = { totalUsers: 0, adminCount: 0, managerCount: 0, workerCount: 0 };
  let employeeStats: EmployeeStatistics = { totalEmployees: 0, activeCount: 0, suspendedCount: 0, terminatedCount: 0 };
  const analytics: DashboardAnalytics = {
    totalCustomers: 0,
    totalJobs: 0,
    totalSalaryBands: 0,
    totalMaterialItems: 0,
    totalAdjustmentRules: 0,
    totalSuitTypes: 0,
    totalSuitOrders: 0,
    totalAuditEvents: 0,
    auditActions: {
      create: 0,
      update: 0,
      delete: 0,
      restore: 0,
    },
    recentAuditEvents: [],
  };

  const include = parseIncludeSections(searchParams?.include);
  const recentAuditLimit = parseAuditLimit(searchParams?.recentAuditLimit);

  try {
    const analyticsResponse: DashboardAnalyticsResponse = await dashboardAnalyticsService.getDashboardAnalytics({
      include,
      recentAuditLimit,
    });

    userStats = {
      totalUsers: analyticsResponse.users?.totalUsers ?? analyticsResponse.overview?.totalUsers ?? 0,
      adminCount: analyticsResponse.users?.adminCount ?? 0,
      managerCount: analyticsResponse.users?.managerCount ?? 0,
      workerCount: analyticsResponse.users?.workerCount ?? 0,
    };

    const activeEmployeeCount = (analyticsResponse.employees?.activeCount ?? 0) + (analyticsResponse.employees?.onLeaveCount ?? 0);
    employeeStats = {
      totalEmployees: analyticsResponse.employees?.totalEmployees ?? analyticsResponse.overview?.totalEmployees ?? 0,
      activeCount: activeEmployeeCount,
      suspendedCount: analyticsResponse.employees?.suspendedCount ?? 0,
      terminatedCount: analyticsResponse.employees?.terminatedCount ?? 0,
    };

    analytics.totalCustomers = analyticsResponse.overview?.totalCustomers ?? 0;
    analytics.totalJobs = analyticsResponse.overview?.totalJobs ?? 0;
    analytics.totalSalaryBands = analyticsResponse.overview?.totalSalaryBands ?? 0;
    analytics.totalMaterialItems = analyticsResponse.overview?.totalMaterialItems ?? 0;
    analytics.totalAdjustmentRules = analyticsResponse.overview?.totalAdjustmentRules ?? 0;
    analytics.totalSuitTypes = analyticsResponse.overview?.totalSuitTypes ?? 0;
    analytics.totalSuitOrders = analyticsResponse.overview?.totalSuitOrders ?? 0;
    analytics.totalAuditEvents = analyticsResponse.audit?.totalEvents ?? analyticsResponse.overview?.totalAuditEvents ?? 0;

    analytics.auditActions.create = analyticsResponse.audit?.createCount ?? 0;
    analytics.auditActions.update = analyticsResponse.audit?.updateCount ?? 0;
    analytics.auditActions.delete = analyticsResponse.audit?.deleteCount ?? 0;
    analytics.auditActions.restore = analyticsResponse.audit?.restoreCount ?? 0;

    analytics.recentAuditEvents = (analyticsResponse.recentAuditEvents ?? []).map((event) => ({
      id: event.id,
      action: event.action,
      entityName: event.entityName,
      summary: event.summary,
      performedByName: event.performedByName,
      timestamp: event.timestamp,
    }));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Dashboard analytics unavailable.";
    loadError = `Some analytics are unavailable: ${message}`;
  }

  return (
    <OverviewView
      userStats={userStats}
      employeeStats={employeeStats}
      analytics={analytics}
      loadError={loadError}
    />
  );
}
