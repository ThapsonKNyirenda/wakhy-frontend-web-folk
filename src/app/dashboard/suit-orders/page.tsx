import SuitOrdersView from "@/components/dashboard/suit-orders/SuitOrdersView";
import { customerService } from "@/services/customer.service";
import { employeeService } from "@/services/employee.service";
import { suitOrderService } from "@/services/suit-order.service";
import { suitTypeService } from "@/services/suit-type.service";
import { OrderStatus, SuitOrder, SuitOrderStatistics } from "@/types";

type SuitOrdersPageData = {
    content: SuitOrder[];
    totalPages: number;
};

type CustomerOption = { id: string; fullName: string };
type EmployeeOption = { id: string; fullName: string; employeeNumber: string };
type SuitTypeOption = { id: string; name: string };

interface PageProps {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const orderStatuses: OrderStatus[] = [
    "DRAFT",
    "MEASURED",
    "ESTIMATED",
    "APPROVED",
    "ASSIGNED",
    "IN_PROGRESS",
    "COMPLETED",
    "DELIVERED",
    "CANCELLED",
];

const emptyStats: SuitOrderStatistics = {
    draftCount: 0,
    measuredCount: 0,
    estimatedCount: 0,
    approvedCount: 0,
    assignedCount: 0,
    inProgressCount: 0,
    completedCount: 0,
    deliveredCount: 0,
    cancelledCount: 0,
};

export default async function SuitOrdersPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const page = typeof params.page === "string" ? Number.parseInt(params.page, 10) || 0 : 0;
    const size = typeof params.size === "string" ? Number.parseInt(params.size, 10) || 20 : 20;
    const sort = typeof params.sort === "string" ? params.sort : "dateCreated,desc";
    const status = typeof params.status === "string" ? params.status : "";
    const customerId = typeof params.customerId === "string" ? params.customerId : "";
    const employeeId = typeof params.employeeId === "string" ? params.employeeId : "";
    const orderNumber = typeof params.orderNumber === "string" ? params.orderNumber : "";

    const selectedStatus = orderStatuses.includes(status as OrderStatus)
        ? (status as OrderStatus)
        : "";

    let errorMessage: string | undefined;
    let data: SuitOrdersPageData = { content: [], totalPages: 1 };
    let statistics: SuitOrderStatistics = emptyStats;

    const [customersResult, employeesResult, suitTypesResult, statsResult] = await Promise.allSettled([
        customerService.getCustomersList(),
        employeeService.getEmployeesList(),
        suitTypeService.getSuitTypesList(),
        suitOrderService.getOrderStatistics(),
    ]);

    const customerOptions: CustomerOption[] =
        customersResult.status === "fulfilled" ? customersResult.value : [];

    const employeeOptions: EmployeeOption[] =
        employeesResult.status === "fulfilled" ? employeesResult.value : [];

    const suitTypeOptions: SuitTypeOption[] =
        suitTypesResult.status === "fulfilled"
            ? suitTypesResult.value.map((item) => ({ id: item.id, name: item.name }))
            : [];

    if (statsResult.status === "fulfilled") {
        statistics = { ...emptyStats, ...statsResult.value };
    }

    try {
        if (orderNumber) {
            const order = await suitOrderService.getOrderByNumber(orderNumber);
            data = { content: [order], totalPages: 1 };
        } else if (selectedStatus) {
            data = await suitOrderService.getOrdersByStatus(selectedStatus, page, size, sort);
        } else if (customerId) {
            data = await suitOrderService.getOrdersByCustomer(customerId, page, size, sort);
        } else if (employeeId) {
            data = await suitOrderService.getOrdersByEmployee(employeeId, page, size, sort);
        } else {
            data = await suitOrderService.getOrders(page, size, sort);
        }
    } catch (error) {
        errorMessage = error instanceof Error ? error.message : "Could not load suit orders.";
    }

    return (
        <SuitOrdersView
            initialOrders={data.content}
            totalPages={data.totalPages}
            currentPage={page}
            statistics={statistics}
            customers={customerOptions}
            employees={employeeOptions}
            suitTypes={suitTypeOptions}
            initialStatus={selectedStatus}
            initialCustomerId={customerId}
            initialEmployeeId={employeeId}
            initialOrderNumber={orderNumber}
            initialSort={sort}
            initialPageSize={size}
            errorMessage={errorMessage}
        />
    );
}
