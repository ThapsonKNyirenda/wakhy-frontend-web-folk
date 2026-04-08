import PayrollView from "../../../components/dashboard/payroll/PayrollView";
import { employeeService } from "@/services/employee.service";
import { payrollService } from "@/services/payroll.service";
import { EmployeeAdjustment, PayrollPreview, PayrollRule } from "@/types";

type PayrollRulesPageData = {
    content: PayrollRule[];
    totalPages: number;
};

type EmployeeAdjustmentsPageData = {
    content: EmployeeAdjustment[];
    totalPages: number;
};

type EmployeeOption = {
    id: string;
    fullName: string;
    employeeNumber: string;
};

interface PageProps {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const toNumber = (value: string | string[] | undefined, fallback = 0) => {
    if (typeof value !== "string") return fallback;
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
};

export default async function PayrollPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const tab = typeof params.tab === "string" ? params.tab : "rules";
    const activeTab =
        tab === "rules" || tab === "adjustments" || tab === "preview"
            ? tab
            : "rules";

    const rulesPage = toNumber(params.rulesPage, 0);
    const adjustmentsPage = toNumber(params.adjustmentsPage, 0);
    const rulesQuery = typeof params.rulesQuery === "string" ? params.rulesQuery : "";
    const adjustmentsQuery =
        typeof params.adjustmentsQuery === "string" ? params.adjustmentsQuery : "";
    const employeeId = typeof params.employeeId === "string" ? params.employeeId : "";

    let errorMessage: string | undefined;
    let rulesData: PayrollRulesPageData = { content: [], totalPages: 1 };
    let adjustmentsData: EmployeeAdjustmentsPageData = { content: [], totalPages: 1 };
    let employees: EmployeeOption[] = [];
    let preview: PayrollPreview | null = null;

    const results = await Promise.allSettled([
        rulesQuery
            ? payrollService.searchPayrollRules(rulesQuery, rulesPage)
            : payrollService.getPayrollRules(rulesPage),
        adjustmentsQuery
            ? payrollService.searchEmployeeAdjustments(
                adjustmentsQuery,
                adjustmentsPage,
                10,
                "dateCreated,desc",
                employeeId || undefined,
            )
            : payrollService.getEmployeeAdjustments(
                adjustmentsPage,
                10,
                "dateCreated,desc",
                employeeId || undefined,
            ),
        employeeService.getEmployeesList(),
        activeTab === "preview" && employeeId
            ? payrollService.previewPayroll(employeeId)
            : Promise.resolve(null),
    ]);

    const errors: string[] = [];

    if (results[0].status === "fulfilled") {
        rulesData = results[0].value;
    } else {
        errors.push(
            results[0].reason instanceof Error
                ? results[0].reason.message
                : "Could not load payroll rules.",
        );
    }

    if (results[1].status === "fulfilled") {
        adjustmentsData = results[1].value;
    } else {
        errors.push(
            results[1].reason instanceof Error
                ? results[1].reason.message
                : "Could not load employee adjustments.",
        );
    }

    if (results[2].status === "fulfilled") {
        employees = results[2].value;
    } else {
        errors.push(
            results[2].reason instanceof Error
                ? results[2].reason.message
                : "Could not load employees list.",
        );
    }

    if (results[3].status === "fulfilled") {
        preview = results[3].value;
    } else {
        errors.push(
            results[3].reason instanceof Error
                ? results[3].reason.message
                : "Could not load payroll preview.",
        );
    }

    if (errors.length > 0) {
        errorMessage = errors.join(" ");
    }

    return (
        <PayrollView
            key={`${activeTab}:${rulesPage}:${adjustmentsPage}:${rulesQuery}:${adjustmentsQuery}:${employeeId}`}
            initialRules={rulesData.content}
            rulesTotalPages={rulesData.totalPages}
            rulesCurrentPage={rulesPage}
            initialAdjustments={adjustmentsData.content}
            adjustmentsTotalPages={adjustmentsData.totalPages}
            adjustmentsCurrentPage={adjustmentsPage}
            employees={employees}
            selectedEmployeeId={employeeId}
            preview={preview}
            activeTab={activeTab}
            initialRulesQuery={rulesQuery}
            initialAdjustmentsQuery={adjustmentsQuery}
            errorMessage={errorMessage}
        />
    );
}
