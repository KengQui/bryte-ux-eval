import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/data-table";
import { Skeleton } from "@/components/ui/skeleton";
import type { ExcelData } from "@shared/schema";

export default function Home() {
  const { data: frameworkData, isLoading: isLoadingFramework } = useQuery<ExcelData | null>({
    queryKey: ["/api/framework"],
    retry: false,
    refetchOnWindowFocus: false,
  });

  return (
    <div className="flex h-full bg-background">
      <div className="flex-1 overflow-y-auto p-4">
        {isLoadingFramework ? (
          <div className="space-y-4">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-[600px] w-full" />
          </div>
        ) : frameworkData ? (
          <DataTable data={frameworkData} />
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground">No framework data available</p>
          </div>
        )}
      </div>
    </div>
  );
}
