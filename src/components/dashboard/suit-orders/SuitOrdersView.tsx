"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard/layout";
import { SuitOrderWorkflowActions } from "@/components/dashboard/suit-orders/SuitOrderWorkflowActions";
import {
    adjustOrderMaterialLine,
    approveSuitOrder,
    assignSuitOrder,
    cancelSuitOrder,
    completeSuitOrder,
    createSuitOrder,
    deleteSuitOrder,
    deliverSuitOrder,
    generateOrderEstimate,
    recordSuitOrderPayment,
    startSuitOrder,
    submitOrderMeasurements,
} from "@/actions/suit-order.actions";
import {
    AdjustMaterialLine,
    CreateSuitOrder,
    MaterialSource,
    OrderStatus,
    SubmitMeasurements,
    SuitOrder,
    SuitOrderStatistics,
} from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
    Plus,
    Download,
    SlidersHorizontal,
    ShieldAlert,
} from "lucide-react";

type CustomerOption = { id: string; fullName: string };
type EmployeeOption = { id: string; fullName: string; employeeNumber: string };
type SuitTypeOption = { id: string; name: string };

interface SuitOrdersViewProps {
    initialOrders: SuitOrder[];
    totalPages: number;
    currentPage: number;
    statistics: SuitOrderStatistics;
    customers: CustomerOption[];
    employees: EmployeeOption[];
    suitTypes: SuitTypeOption[];
    initialStatus: OrderStatus | "";
    initialCustomerId: string;
    initialEmployeeId: string;
    initialOrderNumber: string;
    initialSort: string;
    initialPageSize: number;
    errorMessage?: string;
}

const statusOptions: OrderStatus[] = [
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

const suitOrderSortOptions = [
    { value: "dateCreated,desc", label: "Newest first" },
    { value: "dateCreated,asc", label: "Oldest first" },
    { value: "deadline,asc", label: "Deadline soonest" },
    { value: "balanceDue,desc", label: "Highest balance" },
    { value: "orderNumber,asc", label: "Order number A-Z" },
];

const pageSizeOptions = [10, 20, 50, 100];

const materialSourceOptions: MaterialSource[] = [
    "COMPANY_PROVIDED",
    "CUSTOMER_PROVIDED",
];

const emptyCreateOrder: CreateSuitOrder = {
    customerId: "",
    suitTypeId: "",
    assignedEmployeeId: undefined,
    deadline: undefined,
    notes: "",
};

const emptyMeasurementsForm = {
    suitOrderId: "",
    orderNumber: "",
    componentName: "",
    measurementKey: "",
    measurementValue: 0,
    unit: "cm",
    notes: "",
};

const emptyAdjustMaterialForm: AdjustMaterialLine & {
    orderId: string;
    orderNumber: string;
} = {
    orderNumber: "",
    orderId: "",
    materialLineId: "",
    actualQuantity: undefined,
    actualUnitPrice: undefined,
    materialSource: "COMPANY_PROVIDED",
    notes: "",
};

const emptyPaymentForm = {
    orderId: "",
    orderNumber: "",
    amount: 0,
};

const emptyAssignForm = {
    orderId: "",
    orderNumber: "",
    employeeId: "",
};

const formatMoney = (value: number) =>
    Number(value || 0).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

const statusBadgeClass: Record<OrderStatus, string> = {
    DRAFT: "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300",
    MEASURED: "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
    ESTIMATED: "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
    APPROVED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    ASSIGNED: "border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300",
    IN_PROGRESS: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    COMPLETED: "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300",
    DELIVERED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    CANCELLED: "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300",
};

export default function SuitOrdersView({
    initialOrders,
    totalPages,
    currentPage,
    statistics,
    customers,
    employees,
    suitTypes,
    initialStatus,
    initialCustomerId,
    initialEmployeeId,
    initialOrderNumber,
    initialSort,
    initialPageSize,
    errorMessage,
}: SuitOrdersViewProps) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [statusFilter, setStatusFilter] = useState<OrderStatus | "ALL">(
        initialStatus || "ALL",
    );
    const [customerFilter, setCustomerFilter] = useState(initialCustomerId || "ALL");
    const [employeeFilter, setEmployeeFilter] = useState(initialEmployeeId || "ALL");
    const [orderNumberFilter, setOrderNumberFilter] = useState(initialOrderNumber);
    const [sortBy, setSortBy] = useState(initialSort || "dateCreated,desc");
    const [pageSize, setPageSize] = useState(initialPageSize || 20);

    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isMeasurementDialogOpen, setIsMeasurementDialogOpen] = useState(false);
    const [isAdjustDialogOpen, setIsAdjustDialogOpen] = useState(false);
    const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
    const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isConfirming, setIsConfirming] = useState(false);

    const [pendingDeleteOrder, setPendingDeleteOrder] = useState<SuitOrder | null>(null);

    const [createForm, setCreateForm] = useState<CreateSuitOrder>(emptyCreateOrder);
    const [measurementsForm, setMeasurementsForm] = useState(emptyMeasurementsForm);
    const [adjustForm, setAdjustForm] = useState(emptyAdjustMaterialForm);
    const [paymentForm, setPaymentForm] = useState(emptyPaymentForm);
    const [assignForm, setAssignForm] = useState(emptyAssignForm);

    const totalOrders = useMemo(
        () =>
            statistics.draftCount +
            statistics.measuredCount +
            statistics.estimatedCount +
            statistics.approvedCount +
            statistics.assignedCount +
            statistics.inProgressCount +
            statistics.completedCount +
            statistics.deliveredCount +
            statistics.cancelledCount,
        [statistics],
    );

    const customerNameById = useMemo(
        () => new Map(customers.map((customer) => [customer.id, customer.fullName])),
        [customers],
    );

    const employeeNameById = useMemo(
        () => new Map(employees.map((employee) => [employee.id, employee.fullName])),
        [employees],
    );

    const suitTypeNameById = useMemo(
        () => new Map(suitTypes.map((suitType) => [suitType.id, suitType.name])),
        [suitTypes],
    );

    const orderNumberById = useMemo(
        () => new Map(initialOrders.map((order) => [order.id, order.orderNumber])),
        [initialOrders],
    );

    const materialLineLabelByOrderAndId = useMemo(() => {
        const options = new Map<string, Array<{ id: string; label: string }>>();

        initialOrders.forEach((order) => {
            const orderOptions = order.components.flatMap((component) =>
                component.materials.map((material) => ({
                    id: material.id,
                    label: `${component.componentName} - ${material.materialName}`,
                })),
            );
            options.set(order.id, orderOptions);
        });

        return options;
    }, [initialOrders]);

    const normalizedCustomerFilter =
        customerFilter !== "ALL" && customerNameById.has(customerFilter)
            ? customerFilter
            : "ALL";

    const normalizedEmployeeFilter =
        employeeFilter !== "ALL" && employeeNameById.has(employeeFilter)
            ? employeeFilter
            : "ALL";

    const sortedOrders = useMemo(() => {
        const [field, direction] = sortBy.split(",") as [string, "asc" | "desc"];
        const modifier = direction === "asc" ? 1 : -1;

        const compareText = (a: string, b: string) =>
            a.localeCompare(b, undefined, { sensitivity: "base", numeric: true });

        return [...initialOrders].sort((a, b) => {
            if (field === "orderNumber") return compareText(a.orderNumber, b.orderNumber) * modifier;
            if (field === "deadline") return compareText(a.deadline || "", b.deadline || "") * modifier;
            if (field === "balanceDue") return ((a.balanceDue || 0) - (b.balanceDue || 0)) * modifier;
            return compareText(a.dateCreated || "", b.dateCreated || "") * modifier;
        });
    }, [initialOrders, sortBy]);

    const exportOrdersCsv = () => {
        const headers = [
            "Order Number",
            "Customer",
            "Suit Type",
            "Status",
            "Assigned Employee",
            "Estimated Cost",
            "Amount Paid",
            "Balance Due",
            "Deadline",
            "Created",
        ];

        const escape = (value: string | number | undefined | null) => {
            const stringValue = String(value ?? "");
            return `"${stringValue.replace(/\"/g, '""')}"`;
        };

        const rows = sortedOrders.map((order) => [
            order.orderNumber,
            order.customerName,
            order.suitTypeName,
            order.status,
            order.assignedEmployeeName || "",
            order.estimatedCost,
            order.amountPaid,
            order.balanceDue,
            order.deadline || "",
            order.dateCreated || "",
        ]);

        const csv = [headers, ...rows]
            .map((row) => row.map((cell) => escape(cell)).join(","))
            .join("\n");

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `suit-orders-page-${currentPage + 1}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const updateParams = (mutator: (params: URLSearchParams) => void) => {
        const params = new URLSearchParams(searchParams.toString());
        mutator(params);
        router.push(`/dashboard/suit-orders?${params.toString()}`);
    };

    const goToPage = (nextPage: number) => {
        updateParams((params) => {
            params.set("page", String(nextPage));
        });
    };

    const applyFilters = () => {
        updateParams((params) => {
            if (statusFilter !== "ALL") params.set("status", statusFilter);
            else params.delete("status");

            if (normalizedCustomerFilter !== "ALL") {
                params.set("customerId", normalizedCustomerFilter);
            }
            else params.delete("customerId");

            if (normalizedEmployeeFilter !== "ALL") {
                params.set("employeeId", normalizedEmployeeFilter);
            }
            else params.delete("employeeId");

            if (orderNumberFilter.trim()) params.set("orderNumber", orderNumberFilter.trim());
            else params.delete("orderNumber");

            params.set("sort", sortBy);
            params.set("size", String(pageSize));

            params.set("page", "0");
        });
    };

    const clearFilters = () => {
        setStatusFilter("ALL");
        setCustomerFilter("ALL");
        setEmployeeFilter("ALL");
        setOrderNumberFilter("");

        updateParams((params) => {
            params.delete("status");
            params.delete("customerId");
            params.delete("employeeId");
            params.delete("orderNumber");
            params.set("sort", sortBy);
            params.set("size", String(pageSize));
            params.set("page", "0");
        });
    };

    const submitCreateOrder = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsSubmitting(true);

        const result = await createSuitOrder({
            ...createForm,
            assignedEmployeeId: createForm.assignedEmployeeId || undefined,
            deadline: createForm.deadline || undefined,
            notes: createForm.notes || "",
        });

        if (result.success) {
            toast.success("Suit order created.");
            setIsCreateDialogOpen(false);
            setCreateForm(emptyCreateOrder);
            router.refresh();
        } else {
            toast.error(result.error || "Could not create suit order.");
        }

        setIsSubmitting(false);
    };

    const submitMeasurements = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsSubmitting(true);

        const payload: SubmitMeasurements = {
            suitOrderId: measurementsForm.suitOrderId,
            componentMeasurements: [
                {
                    componentName: measurementsForm.componentName,
                    measurements: [
                        {
                            measurementKey: measurementsForm.measurementKey,
                            measurementValue: Number(measurementsForm.measurementValue || 0),
                            unit: measurementsForm.unit,
                            notes: measurementsForm.notes || "",
                        },
                    ],
                },
            ],
        };

        const result = await submitOrderMeasurements(payload);

        if (result.success) {
            toast.success("Measurements submitted.");
            setIsMeasurementDialogOpen(false);
            setMeasurementsForm(emptyMeasurementsForm);
            router.refresh();
        } else {
            toast.error(result.error || "Could not submit measurements.");
        }

        setIsSubmitting(false);
    };

    const submitMaterialAdjustment = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsSubmitting(true);

        const result = await adjustOrderMaterialLine(adjustForm.orderId, {
            materialLineId: adjustForm.materialLineId,
            actualQuantity:
                adjustForm.actualQuantity === undefined
                    ? undefined
                    : Number(adjustForm.actualQuantity),
            actualUnitPrice:
                adjustForm.actualUnitPrice === undefined
                    ? undefined
                    : Number(adjustForm.actualUnitPrice),
            materialSource: adjustForm.materialSource,
            notes: adjustForm.notes || "",
        });

        if (result.success) {
            toast.success("Material line adjusted.");
            setIsAdjustDialogOpen(false);
            setAdjustForm(emptyAdjustMaterialForm);
            router.refresh();
        } else {
            toast.error(result.error || "Could not adjust this line.");
        }

        setIsSubmitting(false);
    };

    const submitPayment = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsSubmitting(true);

        const result = await recordSuitOrderPayment(
            paymentForm.orderId,
            Number(paymentForm.amount || 0),
        );

        if (result.success) {
            toast.success("Payment recorded.");
            setIsPaymentDialogOpen(false);
            setPaymentForm(emptyPaymentForm);
            router.refresh();
        } else {
            toast.error(result.error || "Could not record this payment.");
        }

        setIsSubmitting(false);
    };

    const submitAssign = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsSubmitting(true);

        const result = await assignSuitOrder(assignForm.orderId, assignForm.employeeId);

        if (result.success) {
            toast.success("Order assigned.");
            setIsAssignDialogOpen(false);
            setAssignForm(emptyAssignForm);
            router.refresh();
        } else {
            toast.error(result.error || "Could not assign this order.");
        }

        setIsSubmitting(false);
    };

    const runLifecycleAction = async (
        action: () => Promise<{ success: boolean; error?: string }>,
        successMessage: string,
        fallbackError: string,
    ) => {
        const result = await action();
        if (result.success) {
            toast.success(successMessage);
            router.refresh();
        } else {
            toast.error(result.error || fallbackError);
        }
    };

    const confirmDelete = async () => {
        if (!pendingDeleteOrder) return;
        setIsConfirming(true);

        const result = await deleteSuitOrder(pendingDeleteOrder.id);
        if (result.success) {
            toast.success("Order deleted.");
            router.refresh();
        } else {
            toast.error(result.error || "Could not delete this order.");
        }

        setIsConfirming(false);
        setPendingDeleteOrder(null);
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

                <div className="grid gap-3 md:grid-cols-5">
                    <div className="rounded-xl border bg-card p-4">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">Total</p>
                        <p className="text-2xl font-semibold">{totalOrders}</p>
                    </div>
                    <div className="rounded-xl border bg-card p-4">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">Pipeline</p>
                        <p className="text-2xl font-semibold">
                            {statistics.draftCount + statistics.measuredCount + statistics.estimatedCount}
                        </p>
                    </div>
                    <div className="rounded-xl border bg-card p-4">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">In Production</p>
                        <p className="text-2xl font-semibold">{statistics.assignedCount + statistics.inProgressCount}</p>
                    </div>
                    <div className="rounded-xl border bg-card p-4">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">Completed</p>
                        <p className="text-2xl font-semibold">{statistics.completedCount}</p>
                    </div>
                    <div className="rounded-xl border bg-card p-4">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">Delivered</p>
                        <p className="text-2xl font-semibold">{statistics.deliveredCount}</p>
                    </div>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="page-title text-2xl tracking-tight">Suit orders</h1>
                        <p className="text-muted-foreground">
                            Operate the full order lifecycle from drafting and measurement to delivery and payment.
                        </p>
                    </div>
                    <Button onClick={() => setIsCreateDialogOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Create order
                    </Button>
                </div>

                <div className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold tracking-tight">Filter and Manage Orders</h2>
                            <p className="text-sm text-muted-foreground">
                                Combine filters, apply sorting, and export the current working set.
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" onClick={exportOrdersCsv}>
                                <Download className="mr-2 h-4 w-4" />
                                Export CSV
                            </Button>
                        </div>
                    </div>

                    <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
                        <div className="space-y-2 xl:col-span-1">
                            <Label>Status</Label>
                            <Select
                                value={statusFilter}
                                onValueChange={(value) =>
                                    setStatusFilter((value as OrderStatus | "ALL" | null) || "ALL")
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Any status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">Any status</SelectItem>
                                    {statusOptions.map((status) => (
                                        <SelectItem key={status} value={status}>
                                            {status}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2 xl:col-span-1">
                            <Label>Customer</Label>
                            <Select
                                value={normalizedCustomerFilter}
                                onValueChange={(value) => setCustomerFilter(value || "ALL")}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Any customer">
                                        {normalizedCustomerFilter !== "ALL"
                                            ? customerNameById.get(normalizedCustomerFilter)
                                            : undefined}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">Any customer</SelectItem>
                                    {customers.map((customer) => (
                                        <SelectItem key={customer.id} value={customer.id}>
                                            {customer.fullName}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2 xl:col-span-1">
                            <Label>Assigned employee</Label>
                            <Select
                                value={normalizedEmployeeFilter}
                                onValueChange={(value) => setEmployeeFilter(value || "ALL")}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Any employee">
                                        {normalizedEmployeeFilter !== "ALL"
                                            ? employeeNameById.get(normalizedEmployeeFilter)
                                            : undefined}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">Any employee</SelectItem>
                                    {employees.map((employee) => (
                                        <SelectItem key={employee.id} value={employee.id}>
                                            {employee.fullName}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2 xl:col-span-1">
                            <Label htmlFor="order-number">Order number</Label>
                            <Input
                                id="order-number"
                                value={orderNumberFilter}
                                onChange={(event) => setOrderNumberFilter(event.target.value)}
                                placeholder="e.g SO-0001"
                            />
                        </div>

                        <div className="space-y-2 xl:col-span-1">
                            <Label>Sort by</Label>
                            <Select
                                value={sortBy}
                                onValueChange={(value) => setSortBy(value || "dateCreated,desc")}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {suitOrderSortOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2 xl:col-span-1">
                            <Label>Rows per page</Label>
                            <Select
                                value={String(pageSize)}
                                onValueChange={(value) => setPageSize(Number(value || 20))}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {pageSizeOptions.map((sizeOption) => (
                                        <SelectItem key={sizeOption} value={String(sizeOption)}>
                                            {sizeOption}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <Button onClick={applyFilters}>
                            <SlidersHorizontal className="mr-2 h-4 w-4" />
                            Apply filters
                        </Button>
                        <Button variant="outline" onClick={clearFilters}>
                            Clear filters
                        </Button>
                        <Badge variant="secondary" className="ml-auto">
                            {sortedOrders.length} order{sortedOrders.length === 1 ? "" : "s"} on this page
                        </Badge>
                    </div>
                </div>

                <div className="rounded-xl border bg-card shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/10 text-muted-foreground">
                                    <th className="h-12 px-4 text-left font-medium">Order</th>
                                    <th className="h-12 px-4 text-left font-medium">Customer</th>
                                    <th className="h-12 px-4 text-left font-medium">Suit Type</th>
                                    <th className="h-12 px-4 text-left font-medium">Status</th>
                                    <th className="h-12 px-4 text-left font-medium">Costs</th>
                                    <th className="h-12 px-4 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="h-24 text-center text-muted-foreground">
                                            No suit orders found.
                                        </td>
                                    </tr>
                                ) : (
                                    sortedOrders.map((order) => (
                                        <tr key={order.id} className="border-b align-top transition-colors hover:bg-muted/50">
                                            <td className="p-4">
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{order.orderNumber}</span>
                                                    {order.deadline && (
                                                        <span className="text-xs text-muted-foreground">Deadline: {order.deadline}</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4">{order.customerName}</td>
                                            <td className="p-4">{order.suitTypeName}</td>
                                            <td className="p-4">
                                                <Badge variant="outline" className={statusBadgeClass[order.status]}>
                                                    {order.status}
                                                </Badge>
                                                {order.assignedEmployeeName && (
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        Assigned: {order.assignedEmployeeName}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="p-4">
                                                <p>Estimated: {formatMoney(order.estimatedCost)}</p>
                                                <p>Paid: {formatMoney(order.amountPaid)}</p>
                                                <p className="font-medium">Due: {formatMoney(order.balanceDue)}</p>
                                            </td>
                                            <td className="p-4 text-right">
                                                <SuitOrderWorkflowActions
                                                    order={order}
                                                    onMeasurements={() => {
                                                        setMeasurementsForm((prev) => ({
                                                            ...prev,
                                                            suitOrderId: order.id,
                                                            orderNumber: order.orderNumber,
                                                            componentName:
                                                                order.components[0]?.componentName || prev.componentName,
                                                        }));
                                                        setIsMeasurementDialogOpen(true);
                                                    }}
                                                    onEstimate={() =>
                                                        runLifecycleAction(
                                                            () => generateOrderEstimate(order.id),
                                                            "Estimate generated.",
                                                            "Could not generate estimate.",
                                                        )
                                                    }
                                                    onAdjustMaterials={() => {
                                                        const firstMaterialLineId = order.components[0]?.materials[0]?.id || "";
                                                        setAdjustForm((prev) => ({
                                                            ...prev,
                                                            orderId: order.id,
                                                            orderNumber: order.orderNumber,
                                                            materialLineId: firstMaterialLineId,
                                                        }));
                                                        setIsAdjustDialogOpen(true);
                                                    }}
                                                    onApprove={() =>
                                                        runLifecycleAction(
                                                            () => approveSuitOrder(order.id),
                                                            "Order approved.",
                                                            "Could not approve this order.",
                                                        )
                                                    }
                                                    onAssign={() => {
                                                        setAssignForm({
                                                            orderId: order.id,
                                                            orderNumber: order.orderNumber,
                                                            employeeId: "",
                                                        });
                                                        setIsAssignDialogOpen(true);
                                                    }}
                                                    onStart={() =>
                                                        runLifecycleAction(
                                                            () => startSuitOrder(order.id),
                                                            "Order started.",
                                                            "Could not start this order.",
                                                        )
                                                    }
                                                    onComplete={() =>
                                                        runLifecycleAction(
                                                            () => completeSuitOrder(order.id),
                                                            "Order completed.",
                                                            "Could not complete this order.",
                                                        )
                                                    }
                                                    onDeliver={() =>
                                                        runLifecycleAction(
                                                            () => deliverSuitOrder(order.id),
                                                            "Order delivered.",
                                                            "Could not deliver this order.",
                                                        )
                                                    }
                                                    onCancel={() =>
                                                        runLifecycleAction(
                                                            () => cancelSuitOrder(order.id),
                                                            "Order cancelled.",
                                                            "Could not cancel this order.",
                                                        )
                                                    }
                                                    onPayment={() => {
                                                        setPaymentForm({
                                                            orderId: order.id,
                                                            orderNumber: order.orderNumber,
                                                            amount: order.balanceDue || 0,
                                                        });
                                                        setIsPaymentDialogOpen(true);
                                                    }}
                                                    onDelete={() => setPendingDeleteOrder(order)}
                                                />
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-muted/10 p-4 text-sm text-muted-foreground">
                        <span>
                            Page {currentPage + 1} of {totalPages || 1}
                        </span>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage === 0}
                                onClick={() => goToPage(0)}
                            >
                                First
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage === 0}
                                onClick={() => goToPage(Math.max(currentPage - 1, 0))}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage >= totalPages - 1}
                                onClick={() => goToPage(Math.min(currentPage + 1, Math.max(totalPages - 1, 0)))}
                            >
                                Next
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage >= totalPages - 1}
                                onClick={() => goToPage(Math.max(totalPages - 1, 0))}
                            >
                                Last
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Create suit order</DialogTitle>
                        <DialogDescription>
                            Start a new order and keep the full tailoring lifecycle in one workflow.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitCreateOrder} className="space-y-4 py-2">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Customer</Label>
                                <Select
                                    value={createForm.customerId}
                                    onValueChange={(value) =>
                                        setCreateForm((prev) => ({ ...prev, customerId: value || "" }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select customer">
                                            {createForm.customerId ? customerNameById.get(createForm.customerId) : undefined}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {customers.map((customer) => (
                                            <SelectItem key={customer.id} value={customer.id}>
                                                {customer.fullName}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Suit type</Label>
                                <Select
                                    value={createForm.suitTypeId}
                                    onValueChange={(value) =>
                                        setCreateForm((prev) => ({ ...prev, suitTypeId: value || "" }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select suit type">
                                            {createForm.suitTypeId ? suitTypeNameById.get(createForm.suitTypeId) : undefined}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {suitTypes.map((suitType) => (
                                            <SelectItem key={suitType.id} value={suitType.id}>
                                                {suitType.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Assign employee (optional)</Label>
                                <Select
                                    value={createForm.assignedEmployeeId || "NONE"}
                                    onValueChange={(value) =>
                                        setCreateForm((prev) => ({
                                            ...prev,
                                            assignedEmployeeId:
                                                !value || value === "NONE" ? undefined : value,
                                        }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select employee">
                                            {createForm.assignedEmployeeId
                                                ? employeeNameById.get(createForm.assignedEmployeeId)
                                                : undefined}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="NONE">Unassigned</SelectItem>
                                        {employees.map((employee) => (
                                            <SelectItem key={employee.id} value={employee.id}>
                                                {employee.fullName}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="deadline">Deadline</Label>
                                <Input
                                    id="deadline"
                                    type="date"
                                    value={createForm.deadline || ""}
                                    onChange={(event) =>
                                        setCreateForm((prev) => ({ ...prev, deadline: event.target.value || undefined }))
                                    }
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="order-notes">Notes</Label>
                            <Textarea
                                id="order-notes"
                                value={createForm.notes || ""}
                                onChange={(event) =>
                                    setCreateForm((prev) => ({ ...prev, notes: event.target.value }))
                                }
                            />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Creating..." : "Create order"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={isMeasurementDialogOpen} onOpenChange={setIsMeasurementDialogOpen}>
                <DialogContent className="sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>Submit measurements</DialogTitle>
                        <DialogDescription>
                            Capture one measurement batch entry. Repeat this quickly for additional dimensions.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitMeasurements} className="space-y-4 py-2">
                        <div className="space-y-2">
                            <Label htmlFor="measurement-order-number">Order</Label>
                            <Input
                                id="measurement-order-number"
                                value={measurementsForm.orderNumber || orderNumberById.get(measurementsForm.suitOrderId) || ""}
                                readOnly
                            />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="component-name">Component</Label>
                                <Input
                                    id="component-name"
                                    value={measurementsForm.componentName}
                                    onChange={(event) =>
                                        setMeasurementsForm((prev) => ({
                                            ...prev,
                                            componentName: event.target.value,
                                        }))
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="measurement-key">Measurement key</Label>
                                <Input
                                    id="measurement-key"
                                    value={measurementsForm.measurementKey}
                                    onChange={(event) =>
                                        setMeasurementsForm((prev) => ({
                                            ...prev,
                                            measurementKey: event.target.value,
                                        }))
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="space-y-2">
                                <Label htmlFor="measurement-value">Value</Label>
                                <Input
                                    id="measurement-value"
                                    type="number"
                                    step="0.01"
                                    value={String(measurementsForm.measurementValue)}
                                    onChange={(event) =>
                                        setMeasurementsForm((prev) => ({
                                            ...prev,
                                            measurementValue: Number(event.target.value || 0),
                                        }))
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="measurement-unit">Unit</Label>
                                <Input
                                    id="measurement-unit"
                                    value={measurementsForm.unit}
                                    onChange={(event) =>
                                        setMeasurementsForm((prev) => ({ ...prev, unit: event.target.value }))
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="measurement-notes">Notes</Label>
                                <Input
                                    id="measurement-notes"
                                    value={measurementsForm.notes}
                                    onChange={(event) =>
                                        setMeasurementsForm((prev) => ({ ...prev, notes: event.target.value }))
                                    }
                                />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsMeasurementDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Submitting..." : "Submit measurements"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={isAdjustDialogOpen} onOpenChange={setIsAdjustDialogOpen}>
                <DialogContent className="sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>Adjust material line</DialogTitle>
                        <DialogDescription>
                            Update actual quantities, pricing, and source to fine-tune real production costs.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitMaterialAdjustment} className="space-y-4 py-2">
                        <div className="space-y-2">
                            <Label htmlFor="adjust-order-number">Order</Label>
                            <Input
                                id="adjust-order-number"
                                value={adjustForm.orderNumber || orderNumberById.get(adjustForm.orderId) || ""}
                                readOnly
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Material line</Label>
                            <Select
                                value={adjustForm.materialLineId || ""}
                                onValueChange={(value) =>
                                    setAdjustForm((prev) => ({ ...prev, materialLineId: value || "" }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select material line">
                                        {materialLineLabelByOrderAndId
                                            .get(adjustForm.orderId)
                                            ?.find((item) => item.id === adjustForm.materialLineId)?.label}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {(materialLineLabelByOrderAndId.get(adjustForm.orderId) || []).map((item) => (
                                        <SelectItem key={item.id} value={item.id}>
                                            {item.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="space-y-2">
                                <Label htmlFor="actual-quantity">Actual quantity</Label>
                                <Input
                                    id="actual-quantity"
                                    type="number"
                                    step="0.01"
                                    value={adjustForm.actualQuantity ?? ""}
                                    onChange={(event) =>
                                        setAdjustForm((prev) => ({
                                            ...prev,
                                            actualQuantity:
                                                event.target.value.trim() === ""
                                                    ? undefined
                                                    : Number(event.target.value),
                                        }))
                                    }
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="actual-unit-price">Actual unit price</Label>
                                <Input
                                    id="actual-unit-price"
                                    type="number"
                                    step="0.01"
                                    value={adjustForm.actualUnitPrice ?? ""}
                                    onChange={(event) =>
                                        setAdjustForm((prev) => ({
                                            ...prev,
                                            actualUnitPrice:
                                                event.target.value.trim() === ""
                                                    ? undefined
                                                    : Number(event.target.value),
                                        }))
                                    }
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Material source</Label>
                                <Select
                                    value={adjustForm.materialSource || "COMPANY_PROVIDED"}
                                    onValueChange={(value) =>
                                        setAdjustForm((prev) => ({
                                            ...prev,
                                            materialSource: (value as MaterialSource | null) || "COMPANY_PROVIDED",
                                        }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {materialSourceOptions.map((source) => (
                                            <SelectItem key={source} value={source}>
                                                {source}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="adjust-notes">Notes</Label>
                            <Textarea
                                id="adjust-notes"
                                value={adjustForm.notes || ""}
                                onChange={(event) =>
                                    setAdjustForm((prev) => ({ ...prev, notes: event.target.value }))
                                }
                            />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsAdjustDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Adjusting..." : "Apply adjustment"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Record payment</DialogTitle>
                        <DialogDescription>
                            Capture payment milestones and keep balance tracking accurate.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitPayment} className="space-y-4 py-2">
                        <div className="space-y-2">
                            <Label htmlFor="payment-order-number">Order</Label>
                            <Input
                                id="payment-order-number"
                                value={paymentForm.orderNumber || orderNumberById.get(paymentForm.orderId) || ""}
                                readOnly
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="payment-amount">Amount</Label>
                            <Input
                                id="payment-amount"
                                type="number"
                                required
                                min="0"
                                step="0.01"
                                value={String(paymentForm.amount)}
                                onChange={(event) =>
                                    setPaymentForm((prev) => ({
                                        ...prev,
                                        amount: Number(event.target.value || 0),
                                    }))
                                }
                            />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Recording..." : "Record payment"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Assign order</DialogTitle>
                        <DialogDescription>
                            Assign this order to an available tailor or production employee.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitAssign} className="space-y-4 py-2">
                        <div className="space-y-2">
                            <Label htmlFor="assign-order-number">Order</Label>
                            <Input
                                id="assign-order-number"
                                value={assignForm.orderNumber || orderNumberById.get(assignForm.orderId) || ""}
                                readOnly
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Employee</Label>
                            <Select
                                value={assignForm.employeeId || ""}
                                onValueChange={(value) =>
                                    setAssignForm((prev) => ({
                                        ...prev,
                                        employeeId: value || "",
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select employee">
                                        {assignForm.employeeId ? employeeNameById.get(assignForm.employeeId) : undefined}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {employees.map((employee) => (
                                        <SelectItem key={employee.id} value={employee.id}>
                                            {employee.fullName}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting || !assignForm.employeeId}>
                                {isSubmitting ? "Assigning..." : "Assign"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmActionDialog
                open={Boolean(pendingDeleteOrder)}
                onOpenChange={(open) => {
                    if (!open) setPendingDeleteOrder(null);
                }}
                title="Delete suit order"
                description="This action removes the order from active records. Use carefully for production traceability."
                confirmLabel="Delete"
                destructive
                isSubmitting={isConfirming}
                onConfirm={confirmDelete}
            />
        </DashboardLayout>
    );
}
