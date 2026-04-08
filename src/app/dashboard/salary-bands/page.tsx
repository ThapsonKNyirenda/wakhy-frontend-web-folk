import { salaryBandService } from "@/services/salary-band.service";
import SalaryBandsView from "@/components/dashboard/salary-bands/SalaryBandsView";
import { SalaryBand } from "@/types";

type SalaryBandsPageData = {
  content: SalaryBand[];
  totalPages: number;
};

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function SalaryBandsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = typeof params.page === 'string' ? parseInt(params.page) : 0;
  const query = typeof params.query === 'string' ? params.query : undefined;

  let errorMessage: string | undefined;
  let data: SalaryBandsPageData = { content: [], totalPages: 1 };

  try {
    if (query) {
      data = await salaryBandService.searchSalaryBands(query, page);
    } else {
      data = await salaryBandService.getSalaryBands(page);
    }
  } catch (error) {
    errorMessage = error instanceof Error ? error.message : "Could not load salary bands.";
  }

  return (
    <SalaryBandsView
      initialBands={data.content}
      totalPages={data.totalPages}
      currentPage={page}
      errorMessage={errorMessage}
    />
  );
}
