import { jobService } from "@/services/job.service";
import JobsView from "@/components/dashboard/jobs/JobsView";
import { Job } from "@/types";

type JobsPageData = {
  content: Job[];
  totalPages: number;
};

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function JobsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = typeof params.page === 'string' ? parseInt(params.page) : 0;
  const query = typeof params.query === 'string' ? params.query : undefined;

  let errorMessage: string | undefined;
  let data: JobsPageData = { content: [], totalPages: 1 };

  try {
    if (query) {
      data = await jobService.searchJobs(query, page);
    } else {
      data = await jobService.getJobs(page);
    }
  } catch (error) {
    errorMessage = error instanceof Error ? error.message : "Could not load job roles.";
  }

  return (
    <JobsView
      initialJobs={data.content}
      totalPages={data.totalPages}
      currentPage={page}
      errorMessage={errorMessage}
    />
  );
}
