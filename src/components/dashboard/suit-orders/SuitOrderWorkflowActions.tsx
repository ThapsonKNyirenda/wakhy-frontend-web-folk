"use client";

import {
    Ban,
    Calculator,
    CheckCircle2,
    ClipboardList,
    MoreHorizontal,
    PencilRuler,
    Play,
    Ruler,
    Sparkles,
    Trash2,
    Truck,
    UserPlus,
    Wallet,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { OrderStatus, SuitOrder } from "@/types";

interface SuitOrderWorkflowActionsProps {
    order: SuitOrder;
    onMeasurements: () => void;
    onEstimate: () => void;
    onAdjustMaterials: () => void;
    onApprove: () => void;
    onAssign: () => void;
    onStart: () => void;
    onComplete: () => void;
    onDeliver: () => void;
    onCancel: () => void;
    onPayment: () => void;
    onDelete: () => void;
}

const productionWorkflow: OrderStatus[] = [
    "DRAFT",
    "MEASURED",
    "ESTIMATED",
    "APPROVED",
    "ASSIGNED",
    "IN_PROGRESS",
    "COMPLETED",
    "DELIVERED",
];

type PrimaryAction = {
    label: string;
    onClick: () => void;
    Icon: typeof Ruler;
    disabled?: boolean;
};

export function SuitOrderWorkflowActions({
    order,
    onMeasurements,
    onEstimate,
    onAdjustMaterials,
    onApprove,
    onAssign,
    onStart,
    onComplete,
    onDeliver,
    onCancel,
    onPayment,
    onDelete,
}: SuitOrderWorkflowActionsProps) {
    const workflowStep = Math.max(productionWorkflow.indexOf(order.status) + 1, 1);

    const primaryActionByStatus: Record<OrderStatus, PrimaryAction | null> = {
        DRAFT: {
            label: "Capture Measurements",
            onClick: onMeasurements,
            Icon: Ruler,
        },
        MEASURED: {
            label: "Generate Estimate",
            onClick: onEstimate,
            Icon: Calculator,
        },
        ESTIMATED: {
            label: "Approve Order",
            onClick: onApprove,
            Icon: Sparkles,
        },
        APPROVED: {
            label: "Assign Tailor",
            onClick: onAssign,
            Icon: UserPlus,
        },
        ASSIGNED: {
            label: "Start Production",
            onClick: onStart,
            Icon: Play,
        },
        IN_PROGRESS: {
            label: "Mark Complete",
            onClick: onComplete,
            Icon: CheckCircle2,
        },
        COMPLETED: {
            label: "Mark Delivered",
            onClick: onDeliver,
            Icon: Truck,
        },
        DELIVERED: {
            label: "Record Payment",
            onClick: onPayment,
            Icon: Wallet,
            disabled: order.balanceDue <= 0,
        },
        CANCELLED: {
            label: "Record Payment",
            onClick: onPayment,
            Icon: Wallet,
            disabled: order.balanceDue <= 0,
        },
    };

    const primaryAction = primaryActionByStatus[order.status];

    return (
        <div className="flex flex-wrap items-center justify-end gap-2">
            <Badge variant="outline" className="border-primary/25 bg-primary/5 text-primary">
                Step {Math.min(workflowStep, productionWorkflow.length)} / {productionWorkflow.length}
            </Badge>

            {primaryAction && (
                <Button size="sm" onClick={primaryAction.onClick} disabled={primaryAction.disabled}>
                    <primaryAction.Icon className="mr-2 h-4 w-4" />
                    {primaryAction.label}
                </Button>
            )}

            <DropdownMenu>
                <DropdownMenuTrigger>
                    <Button variant="outline" size="sm">
                        <ClipboardList className="mr-2 h-4 w-4" />
                        Workflow
                        <MoreHorizontal className="ml-2 h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Planning</DropdownMenuLabel>
                        <DropdownMenuItem onClick={onMeasurements}>
                            <Ruler className="mr-2 h-4 w-4" />
                            Capture measurements
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={onEstimate}>
                            <Calculator className="mr-2 h-4 w-4" />
                            Generate estimate
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={onAdjustMaterials}>
                            <PencilRuler className="mr-2 h-4 w-4" />
                            Adjust material lines
                        </DropdownMenuItem>
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Execution</DropdownMenuLabel>
                        <DropdownMenuItem onClick={onApprove}>
                            <Sparkles className="mr-2 h-4 w-4" />
                            Approve order
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={onAssign}>
                            <UserPlus className="mr-2 h-4 w-4" />
                            Assign tailor
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={onStart}>
                            <Play className="mr-2 h-4 w-4" />
                            Start production
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={onComplete}>
                            <CheckCircle2 className="mr-2 h-4 w-4" />
                            Complete production
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={onDeliver}>
                            <Truck className="mr-2 h-4 w-4" />
                            Deliver order
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={onCancel}>
                            <Ban className="mr-2 h-4 w-4" />
                            Cancel order
                        </DropdownMenuItem>
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Finance & Records</DropdownMenuLabel>
                        <DropdownMenuItem onClick={onPayment} disabled={order.balanceDue <= 0}>
                            <Wallet className="mr-2 h-4 w-4" />
                            Record payment
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete order
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
