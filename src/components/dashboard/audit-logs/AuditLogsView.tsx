"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuditLog } from "@/types";
import DashboardLayout from "@/components/dashboard/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, ShieldCheck, Download, ShieldAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface AuditLogsViewProps {
  initialLogs: AuditLog[];
  totalPages: number;
  currentPage: number;
  errorMessage?: string;
}

export default function AuditLogsView({ initialLogs, totalPages, currentPage, errorMessage }: AuditLogsViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("query") || "");

  useEffect(() => {
    const timeout = setTimeout(() => {
      const trimmed = searchQuery.trim();
      const currentQuery = searchParams.get("query") || "";

      if (trimmed === currentQuery) {
        return;
      }

      const params = new URLSearchParams(searchParams);
      if (trimmed) params.set("query", trimmed);
      else params.delete("query");
      params.set("page", "0");
      router.push(`/dashboard/audit-logs?${params.toString()}`);
    }, 350);

    return () => clearTimeout(timeout);
  }, [searchQuery, searchParams, router]);

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", newPage.toString());
    router.push(`/dashboard/audit-logs?${params.toString()}`);
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'CREATE': return 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20';
      case 'UPDATE': return 'bg-blue-500/10 text-blue-500 hover:bg-blue-500/20';
      case 'DELETE': return 'bg-destructive/10 text-destructive hover:bg-destructive/20';
      case 'RESTORE': return 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col space-y-6">
        {errorMessage && (
          <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
            <ShieldAlert className="h-4 w-4" />
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="page-title text-2xl tracking-tight">Audit trail</h1>
            <p className="text-muted-foreground">Review security and data-change events across the workspace.</p>
          </div>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" /> Export audit log
          </Button>
        </div>

        <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b bg-muted/20">
            <div className="flex gap-3 max-w-md w-full">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by performer, action, or summary..."
                  className="pl-9 bg-background"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/10 text-muted-foreground">
                  <th className="h-12 px-4 text-left align-middle font-medium w-45">Timestamp</th>
                  <th className="h-12 px-4 text-left align-middle font-medium w-30">Action</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">Description</th>
                  <th className="h-12 px-4 text-left align-middle font-medium w-42">User</th>
                  <th className="h-12 px-4 text-left align-middle font-medium w-36">IP Address</th>
                  <th className="h-12 px-4 text-left align-middle font-medium w-60">Browser Agent</th>
                </tr>
              </thead>
              <tbody>
                {initialLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="h-24 text-center text-muted-foreground">
                      No audit events recorded.
                    </td>
                  </tr>
                ) : (
                  initialLogs.map((log) => (
                    <tr key={log.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                      <td className="p-4 align-middle whitespace-nowrap text-muted-foreground">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="p-4 align-middle">
                        <Badge variant="secondary" className={getActionColor(log.action)}>
                          {log.action}
                        </Badge>
                      </td>
                      <td className="p-4 align-middle">
                        <div className="flex flex-col gap-1">
                          <span className="font-medium">
                            {log.entityName} <span className="text-muted-foreground font-normal">#{log.entityId.substring(0, 8)}</span>
                          </span>
                          <span className="text-muted-foreground text-xs leading-tight">
                            {log.summary || `Performed ${log.action} on ${log.entityName}`}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 align-middle">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-muted-foreground opacity-50" />
                          <div className="flex flex-col">
                            <span className="font-medium">{log.performedByName}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 align-middle text-muted-foreground font-mono text-xs whitespace-nowrap">
                        {log.ipAddress || 'INTERNAL'}
                      </td>
                      <td className="p-4 align-middle text-muted-foreground text-xs max-w-72 truncate" title={log.userAgent || "Unknown agent"}>
                        {log.userAgent || "Unknown agent"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t flex items-center justify-between text-sm text-muted-foreground bg-muted/10">
            <div>
              Showing page {currentPage + 1} of {totalPages || 1}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 0} onClick={() => handlePageChange(currentPage - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={currentPage >= totalPages - 1} onClick={() => handlePageChange(currentPage + 1)}>Next</Button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
