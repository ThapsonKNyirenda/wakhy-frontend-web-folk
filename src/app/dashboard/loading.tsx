import DashboardLayout from "@/components/dashboard/layout";
import { PageLoader } from "@/components/ui/loaders";

export default function DashboardLoading() {
    return (
        <DashboardLayout>
            <div className="rounded-2xl border border-border/60 bg-card/40">
                <PageLoader className="min-h-[55vh]" />
            </div>
        </DashboardLayout>
    );
}
