import SuitTypesView from "@/components/dashboard/suit-types/SuitTypesView";
import { materialItemService } from "@/services/material-item.service";
import { suitTypeService } from "@/services/suit-type.service";
import { MaterialItem, SuitType } from "@/types";

type SuitTypesPageData = {
    content: SuitType[];
    totalPages: number;
};

interface PageProps {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function SuitTypesPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const page = typeof params.page === "string" ? Number.parseInt(params.page, 10) || 0 : 0;
    const size = typeof params.size === "string" ? Number.parseInt(params.size, 10) || 20 : 20;
    const sort = typeof params.sort === "string" ? params.sort : "name,asc";

    let errorMessage: string | undefined;
    let data: SuitTypesPageData = { content: [], totalPages: 1 };

    const materialItemsResult = await materialItemService.getMaterialItemsList().catch(() => [] as MaterialItem[]);

    try {
        data = await suitTypeService.getSuitTypes(page, size, sort);
    } catch (error) {
        errorMessage = error instanceof Error ? error.message : "Could not load suit types.";
    }

    return (
        <SuitTypesView
            initialSuitTypes={data.content}
            totalPages={data.totalPages}
            currentPage={page}
            materialItems={materialItemsResult}
            initialSort={sort}
            initialPageSize={size}
            errorMessage={errorMessage}
        />
    );
}
