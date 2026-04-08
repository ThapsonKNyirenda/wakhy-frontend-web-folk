import { customerService } from "@/services/customer.service";
import CustomersView from "@/components/dashboard/customers/CustomersView";
import { Customer } from "@/types";

type CustomersPageData = {
  content: Customer[];
  totalPages: number;
};

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function CustomersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = typeof params.page === 'string' ? parseInt(params.page) : 0;
  const query = typeof params.query === 'string' ? params.query : undefined;

  let errorMessage: string | undefined;
  let data: CustomersPageData = { content: [], totalPages: 1 };

  try {
    if (query) {
      data = await customerService.searchCustomers(query, page);
    } else {
      data = await customerService.getCustomers(page);
    }
  } catch (error) {
    errorMessage = error instanceof Error ? error.message : "Could not load customers.";
  }

  return (
    <CustomersView
      initialCustomers={data.content}
      totalPages={data.totalPages}
      currentPage={page}
      errorMessage={errorMessage}
    />
  );
}
