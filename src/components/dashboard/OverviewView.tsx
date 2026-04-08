"use client";

import React from "react";
import DashboardLayout from "@/components/dashboard/layout";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AuditAction, EmployeeStatistics, UserStatistics } from "@/types";
import {
  Users,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Clock,
  Circle,
  UserCheck,
  AlertTriangle,
} from "lucide-react";

interface OverviewAuditEvent {
  id: string;
  action: AuditAction;
  entityName: string;
  summary: string;
  performedByName: string;
  timestamp: string;
}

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

interface OverviewViewProps {
  userStats: UserStatistics;
  employeeStats: EmployeeStatistics;
  analytics: DashboardAnalytics;
  loadError?: string;
}

const formatRelativeTime = (timestamp: string) => {
  const eventTime = new Date(timestamp).getTime();

  if (Number.isNaN(eventTime)) {
    return "Unknown time";
  }

  const elapsedMinutes = Math.floor((Date.now() - eventTime) / (1000 * 60));

  if (elapsedMinutes < 1) return "Just now";
  if (elapsedMinutes < 60) return `${elapsedMinutes} minute${elapsedMinutes === 1 ? "" : "s"} ago`;

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `${elapsedHours} hour${elapsedHours === 1 ? "" : "s"} ago`;

  const elapsedDays = Math.floor(elapsedHours / 24);
  if (elapsedDays < 7) return `${elapsedDays} day${elapsedDays === 1 ? "" : "s"} ago`;

  return new Date(timestamp).toLocaleDateString();
};

const getActionMeta = (action: AuditAction) => {
  if (action === "CREATE") {
    return { icon: UserCheck, iconColor: "text-emerald-500", dot: "fill-emerald-500 text-emerald-500" };
  }

  if (action === "UPDATE") {
    return { icon: Activity, iconColor: "text-blue-500", dot: "fill-blue-500 text-blue-500" };
  }

  if (action === "DELETE") {
    return { icon: AlertTriangle, iconColor: "text-destructive", dot: "fill-destructive text-destructive" };
  }

  return { icon: ShieldCheck, iconColor: "text-amber-500", dot: "fill-amber-500 text-amber-500" };
};

export default function OverviewView({ userStats, employeeStats, analytics, loadError }: OverviewViewProps) {
  const activeCount = employeeStats?.activeCount || 0;
  const suspendedCount = employeeStats?.suspendedCount || 0;
  const terminatedCount = employeeStats?.terminatedCount || 0;
  const totalEmployees = employeeStats?.totalEmployees || 0;
  const totalUsers = userStats?.totalUsers || 0;
  const totalCustomers = analytics?.totalCustomers || 0;
  const totalJobs = analytics?.totalJobs || 0;
  const totalSalaryBands = analytics?.totalSalaryBands || 0;
  const totalMaterialItems = analytics?.totalMaterialItems || 0;
  const totalAdjustmentRules = analytics?.totalAdjustmentRules || 0;
  const totalSuitTypes = analytics?.totalSuitTypes || 0;
  const totalSuitOrders = analytics?.totalSuitOrders || 0;

  const getPercentage = (count: number, total: number) => {
    if (!total) return 0;
    return Math.round((count / total) * 100);
  };

  const accountCoverage = getPercentage(totalUsers, totalEmployees);
  const workforceStability = Math.max(
    0,
    100 - getPercentage(suspendedCount, totalEmployees) - getPercentage(terminatedCount, totalEmployees),
  );

  const actionDistribution = [
    {
      label: "Create",
      value: analytics.auditActions.create,
      barColor: "bg-emerald-500",
      labelColor: "text-emerald-500",
    },
    {
      label: "Update",
      value: analytics.auditActions.update,
      barColor: "bg-blue-500",
      labelColor: "text-blue-500",
    },
    {
      label: "Delete",
      value: analytics.auditActions.delete,
      barColor: "bg-destructive",
      labelColor: "text-destructive",
    },
    {
      label: "Restore",
      value: analytics.auditActions.restore,
      barColor: "bg-amber-500",
      labelColor: "text-amber-500",
    },
  ];

  const recentActionTotal = actionDistribution.reduce((sum, item) => sum + item.value, 0);

  const statCards = [
    {
      title: "Workforce Size",
      value: totalEmployees,
      trend: `${accountCoverage}% account coverage`,
      isUp: true,
      icon: Activity,
      color: "text-emerald-500",
      bgInfo: "bg-emerald-500/10",
    },
    {
      title: "Active Employees",
      value: activeCount,
      trend: `${getPercentage(activeCount, totalEmployees)}% of workforce`,
      isUp: true,
      icon: Users,
      color: "text-blue-500",
      bgInfo: "bg-blue-500/10",
    },
    {
      title: "User Accounts",
      value: totalUsers,
      trend: `${userStats.adminCount + userStats.managerCount} admins/managers`,
      isUp: totalUsers > 0,
      icon: Users,
      color: "text-indigo-500",
      bgInfo: "bg-indigo-500/10",
    },
    {
      title: "Audit Events",
      value: analytics.totalAuditEvents,
      trend: `${analytics.auditActions.update} recent updates`,
      isUp: true,
      icon: ShieldCheck,
      color: "text-amber-500",
      bgInfo: "bg-amber-500/10",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8 pb-10 animate-in fade-in duration-500">
        {loadError && (
          <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
            <AlertDescription>{loadError}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat) => (
            <Card key={stat.title} className="relative overflow-hidden group hover:border-primary/30 transition-colors duration-300">
              <div className={`absolute top-0 right-0 p-4 opacity-10 transition-transform group-hover:scale-110 group-hover:-translate-y-1 group-hover:translate-x-1 ${stat.color}`}>
                <stat.icon className="w-16 h-16" />
              </div>
              <CardContent className="p-6 relative z-10 flex flex-col justify-between h-full space-y-4">
                <div className="flex justify-between items-start">
                  <div className={`p-2 rounded-xl ${stat.bgInfo}`}>
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <div className={`flex items-center text-xs font-semibold px-2 py-1 rounded-full ${stat.isUp ? "bg-emerald-500/10 text-emerald-600" : "bg-destructive/10 text-destructive"}`}>
                    {stat.isUp ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                    {stat.trend}
                  </div>
                </div>
                <div>
                  <h3 className="text-3xl font-bold tracking-tight">{stat.value}</h3>
                  <p className="text-sm font-medium text-muted-foreground mt-1">{stat.title}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="xl:col-span-2 flex flex-col border-border/70">
            <CardHeader className="border-b border-border/70 bg-muted/20">
              <CardTitle className="text-lg">Employee status distribution</CardTitle>
              <CardDescription>Snapshot of active, suspended, and terminated employees.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 p-6">
              <div className="space-y-3">
                <div className="flex justify-between text-sm font-medium text-foreground">
                  <span>Total employees</span>
                  <span className="text-muted-foreground">{totalEmployees} people</span>
                </div>

                <div className="flex h-6 w-full overflow-hidden rounded-full border border-border/60 bg-secondary shadow-inner">
                  <div style={{ width: `${getPercentage(activeCount, totalEmployees)}%` }} className="h-full bg-emerald-500" />
                  <div style={{ width: `${getPercentage(suspendedCount, totalEmployees)}%` }} className="h-full bg-amber-500" />
                  <div style={{ width: `${getPercentage(terminatedCount, totalEmployees)}%` }} className="h-full bg-destructive" />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t pt-4 sm:grid-cols-3">
                <div className="space-y-1">
                  <div className="flex items-center text-sm font-medium text-muted-foreground">
                    <Circle className="mr-2 h-3 w-3 fill-emerald-500 text-emerald-500" />
                    Active
                  </div>
                  <p className="flex items-baseline gap-2 text-2xl font-bold">
                    {activeCount}
                    <span className="text-sm font-normal text-muted-foreground">{getPercentage(activeCount, totalEmployees)}%</span>
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center text-sm font-medium text-muted-foreground">
                    <Circle className="mr-2 h-3 w-3 fill-amber-500 text-amber-500" />
                    Suspended
                  </div>
                  <p className="flex items-baseline gap-2 text-2xl font-bold">
                    {suspendedCount}
                    <span className="text-sm font-normal text-muted-foreground">{getPercentage(suspendedCount, totalEmployees)}%</span>
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center text-sm font-medium text-muted-foreground">
                    <Circle className="mr-2 h-3 w-3 fill-destructive text-destructive" />
                    Terminated
                  </div>
                  <p className="flex items-baseline gap-2 text-2xl font-bold">
                    {terminatedCount}
                    <span className="text-sm font-normal text-muted-foreground">{getPercentage(terminatedCount, totalEmployees)}%</span>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="flex flex-col border-border/70">
            <CardHeader className="border-b border-border/70 bg-muted/20 pb-4">
              <CardTitle className="text-lg">Operational health</CardTitle>
              <CardDescription>Quick performance and governance indicators.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5 p-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Workforce stability</span>
                  <span className="font-semibold">{workforceStability}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${workforceStability}%` }} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Employee account coverage</span>
                  <span className="font-semibold">{accountCoverage}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-blue-500" style={{ width: `${accountCoverage}%` }} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t pt-4">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Policy alerts</p>
                  <p className="mt-1 text-2xl font-bold">{suspendedCount + terminatedCount}</p>
                  <p className="text-xs text-muted-foreground">Suspended + terminated records</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Recent updates</p>
                  <p className="mt-1 text-2xl font-bold">{analytics.auditActions.update}</p>
                  <p className="text-xs text-muted-foreground">From latest audit feed</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t pt-4 text-center">
                <div className="rounded-lg border bg-muted/20 p-2.5">
                  <p className="text-xs text-muted-foreground">Customers</p>
                  <p className="text-base font-semibold">{totalCustomers}</p>
                </div>
                <div className="rounded-lg border bg-muted/20 p-2.5">
                  <p className="text-xs text-muted-foreground">Job Roles</p>
                  <p className="text-base font-semibold">{totalJobs}</p>
                </div>
                <div className="rounded-lg border bg-muted/20 p-2.5">
                  <p className="text-xs text-muted-foreground">Salary Bands</p>
                  <p className="text-base font-semibold">{totalSalaryBands}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t pt-4 text-center">
                <div className="rounded-lg border bg-muted/20 p-2.5">
                  <p className="text-xs text-muted-foreground">Material Items</p>
                  <p className="text-base font-semibold">{totalMaterialItems}</p>
                </div>
                <div className="rounded-lg border bg-muted/20 p-2.5">
                  <p className="text-xs text-muted-foreground">Adjustment Rules</p>
                  <p className="text-base font-semibold">{totalAdjustmentRules}</p>
                </div>
                <div className="rounded-lg border bg-muted/20 p-2.5">
                  <p className="text-xs text-muted-foreground">Suit Types</p>
                  <p className="text-base font-semibold">{totalSuitTypes}</p>
                </div>
                <div className="rounded-lg border bg-muted/20 p-2.5">
                  <p className="text-xs text-muted-foreground">Suit Orders</p>
                  <p className="text-base font-semibold">{totalSuitOrders}</p>
                </div>
              </div>

              <div className="rounded-lg border bg-muted/20 p-3 text-xs text-muted-foreground">
                Monitoring {analytics.totalCustomers + analytics.totalJobs + analytics.totalSalaryBands + analytics.totalMaterialItems + analytics.totalAdjustmentRules + analytics.totalSuitTypes + analytics.totalSuitOrders} operational records across core modules.
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="flex flex-col border-border/70">
            <CardHeader className="border-b border-border/70 bg-muted/20">
              <CardTitle className="text-lg">Audit action mix</CardTitle>
              <CardDescription>Distribution from the latest audit events feed.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              {actionDistribution.map((item) => {
                const percent = recentActionTotal ? Math.round((item.value / recentActionTotal) * 100) : 0;

                return (
                  <div key={item.label} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className={`font-medium ${item.labelColor}`}>{item.label}</span>
                      <span className="text-muted-foreground">
                        {item.value} ({percent}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div className={`h-full rounded-full ${item.barColor}`} style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })}

              <div className="rounded-lg border bg-muted/20 p-3 text-xs text-muted-foreground">
                Total sampled events: {recentActionTotal}
              </div>
            </CardContent>
          </Card>

          <Card className="xl:col-span-2 flex flex-col border-border/70">
            <CardHeader className="border-b border-border/70 bg-muted/20 pb-4">
              <CardTitle className="text-lg">Recent activity</CardTitle>
              <CardDescription>Latest events pulled from the audit trail.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              {analytics.recentAuditEvents.length === 0 ? (
                <div className="p-6 text-sm text-muted-foreground">No recent activity available.</div>
              ) : (
                <div className="relative space-y-6 p-6">
                  <div className="absolute bottom-8 left-10 top-8 w-px bg-border" />

                  {analytics.recentAuditEvents.map((event) => {
                    const actionMeta = getActionMeta(event.action);
                    const EventIcon = actionMeta.icon;

                    return (
                      <div key={event.id} className="relative flex items-start gap-4">
                        <div className="relative z-10 rounded-full border border-border bg-background p-2 shadow-sm">
                          <EventIcon className={`h-4 w-4 ${actionMeta.iconColor}`} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold leading-snug">
                            {event.action} {event.entityName}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {event.summary || `Action recorded by ${event.performedByName || "system"}.`}
                          </p>
                          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Circle className={`h-3 w-3 ${actionMeta.dot}`} />
                            {event.performedByName || "System"}
                            <span className="text-border">•</span>
                            <Clock className="h-3 w-3" />
                            {formatRelativeTime(event.timestamp)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="border-t bg-muted/10 p-4">
                <Button variant="ghost" className="w-full text-sm text-primary" onClick={() => window.location.assign("/dashboard/audit-logs")}>
                  Open full audit trail
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
