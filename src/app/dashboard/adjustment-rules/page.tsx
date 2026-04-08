import AdjustmentRulesView from "@/components/dashboard/adjustment-rules/AdjustmentRulesView";
import { materialAdjustmentRuleService } from "@/services/material-adjustment-rule.service";
import { materialItemService } from "@/services/material-item.service";
import { suitTypeService } from "@/services/suit-type.service";
import { AdjustmentRule, MaterialItem, SuitType } from "@/types";

type RulesPageData = {
    content: AdjustmentRule[];
    totalPages: number;
};

interface PageProps {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function AdjustmentRulesPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const page = typeof params.page === "string" ? Number.parseInt(params.page, 10) || 0 : 0;
    const size = typeof params.size === "string" ? Number.parseInt(params.size, 10) || 20 : 20;
    const sort = typeof params.sort === "string" ? params.sort : "priority,asc";
    const componentId = typeof params.componentId === "string" ? params.componentId : "";
    const materialId = typeof params.materialId === "string" ? params.materialId : "";

    let errorMessage: string | undefined;
    let data: RulesPageData = { content: [], totalPages: 1 };

    const [materialItemsResult, suitTypesResult] = await Promise.allSettled([
        materialItemService.getMaterialItemsList(),
        suitTypeService.getSuitTypesList(),
    ]);

    const materialItems: MaterialItem[] =
        materialItemsResult.status === "fulfilled" ? materialItemsResult.value : [];
    const suitTypes: SuitType[] =
        suitTypesResult.status === "fulfilled" ? suitTypesResult.value : [];

    try {
        if (componentId && materialId) {
            const rules = await materialAdjustmentRuleService.getRulesByComponentAndMaterial(
                componentId,
                materialId,
            );
            data = { content: rules, totalPages: 1 };
        } else if (componentId) {
            const rules = await materialAdjustmentRuleService.getRulesByComponent(componentId);
            data = { content: rules, totalPages: 1 };
        } else {
            data = await materialAdjustmentRuleService.getRules(page, size, sort);
        }
    } catch (error) {
        errorMessage =
            error instanceof Error
                ? error.message
                : "Could not load material adjustment rules.";
    }

    return (
        <AdjustmentRulesView
            initialRules={data.content}
            totalPages={data.totalPages}
            currentPage={page}
            materialItems={materialItems}
            suitTypes={suitTypes}
            initialComponentId={componentId}
            initialMaterialId={materialId}
            initialSort={sort}
            initialPageSize={size}
            errorMessage={errorMessage}
        />
    );
}
