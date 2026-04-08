import MaterialItemsView from "@/components/dashboard/material-items/MaterialItemsView";
import { materialItemService } from "@/services/material-item.service";
import { MaterialCategory, MaterialItem } from "@/types";

type MaterialItemsPageData = {
    content: MaterialItem[];
    totalPages: number;
};

interface PageProps {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const categories: Array<MaterialCategory | "ALL"> = [
    "ALL",
    "FABRIC",
    "BUTTON",
    "ZIP",
    "LINING",
    "THREAD",
    "PADDING",
    "ACCESSORY",
    "OTHER",
];

export default async function MaterialItemsPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const page = typeof params.page === "string" ? Number.parseInt(params.page, 10) || 0 : 0;
    const size = typeof params.size === "string" ? Number.parseInt(params.size, 10) || 20 : 20;
    const sort = typeof params.sort === "string" ? params.sort : "name,asc";
    const query = typeof params.query === "string" ? params.query.trim() : "";
    const rawCategory = typeof params.category === "string" ? params.category : "ALL";
    const category = categories.includes(rawCategory as MaterialCategory | "ALL")
        ? (rawCategory as MaterialCategory | "ALL")
        : "ALL";

    let errorMessage: string | undefined;
    let data: MaterialItemsPageData = { content: [], totalPages: 1 };

    try {
        if (query) {
            data = await materialItemService.searchMaterialItems(query, page, size, sort);
        } else if (category !== "ALL") {
            const list = await materialItemService.getMaterialItemsByCategory(category);
            data = { content: list, totalPages: 1 };
        } else {
            data = await materialItemService.getMaterialItems(page, size, sort);
        }
    } catch (error) {
        errorMessage =
            error instanceof Error ? error.message : "Could not load material items.";
    }

    return (
        <MaterialItemsView
            initialItems={data.content}
            totalPages={data.totalPages}
            currentPage={page}
            selectedCategory={category}
            initialQuery={query}
            initialSort={sort}
            initialPageSize={size}
            errorMessage={errorMessage}
        />
    );
}
