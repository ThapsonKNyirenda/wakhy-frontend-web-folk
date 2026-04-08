import { employeeService } from "@/services/employee.service";
import { jobService } from "@/services/job.service";
import { salaryBandService } from "@/services/salary-band.service";
import EmployeesView from "@/components/dashboard/employees/EmployeesView";
import { Employee } from "@/types";

type EmployeesPageData = {
  content: Employee[];
  totalPages: number;
};

type JobOption = { id: string; title: string };
type SalaryBandOption = { id: string; name: string };

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function EmployeesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = typeof params.page === 'string' ? parseInt(params.page) : 0;
  const query = typeof params.query === 'string' ? params.query : undefined;

  let errorMessage: string | undefined;
  let empData: EmployeesPageData = { content: [], totalPages: 1 };
  let jobsList: JobOption[] = [];
  let bandsList: SalaryBandOption[] = [];

  try {
    [empData, jobsList, bandsList] = await Promise.all([
      query ? employeeService.searchEmployees(query, page) : employeeService.getEmployees(page),
      jobService.getJobsList(),
      salaryBandService.getSalaryBandsList(),
    ]);
  } catch (error) {
    errorMessage = error instanceof Error ? error.message : "Could not load employee records.";
  }

  return (
    <EmployeesView
      initialEmployees={empData.content}
      totalPages={empData.totalPages}
      currentPage={page}
      jobs={jobsList}
      salaryBands={bandsList}
      errorMessage={errorMessage}
    />
  );
}
