import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { ExcelData, ExcelRow } from "@shared/schema";

interface DataTableProps {
  data: ExcelData;
}

export function DataTable({ data }: DataTableProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const visibleHeaders = useMemo(() => {
    const filtered = data.headers.filter(header => header !== "__EMPTY_1" && header !== "__EMPTY_2");
    const sourceIdx = filtered.indexOf("source");
    if (sourceIdx > 0) {
      const reordered = [...filtered];
      const first = reordered[0];
      reordered[0] = reordered[sourceIdx];
      reordered[sourceIdx] = first;
      return reordered;
    }
    return filtered;
  }, [data.headers]);

  const isSectionHeader = (row: ExcelRow): boolean => {
    for (const header of visibleHeaders) {
      if (header === "__EMPTY" || header === "source") continue;
      if (row[header] !== "" && row[header] !== null && row[header] !== undefined) {
        return false;
      }
    }
    return true;
  };

  const isMainSection = (row: ExcelRow): boolean => {
    if (!isSectionHeader(row)) return false;
    const headerText = String(row[data.headers[0]] || "").trim();
    return ["Orchestrator", "Agent - data handling", "Conversation Design", "Performance Targets"].includes(headerText);
  };

  const filteredData = useMemo(() => {
    let filtered = data.rows;

    if (searchTerm) {
      filtered = filtered.filter((row) =>
        Object.values(row).some((value) =>
          String(value).toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    return filtered;
  }, [data.rows, searchTerm]);

  const stats = useMemo(() => {
    let total = 0;
    let yes = 0;
    let no = 0;
    data.rows.forEach(row => {
      if (!isSectionHeader(row)) {
        total++;
        const vals = visibleHeaders.slice(1).map(h => String(row[h] || ""));
        vals.forEach(v => {
          if (v.includes("Yes")) yes++;
          if (v.includes("No")) no++;
        });
      }
    });
    return { total, yes, no };
  }, [data.rows, visibleHeaders]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search criteria, milestones..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs font-medium">
            {stats.total} criteria
          </Badge>
        </div>
      </div>

      <Card className="overflow-hidden border-card-border">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 z-10">
              <tr className="bg-muted">
                {visibleHeaders.map((header, idx) => (
                  <th
                    key={idx}
                    className={`text-left px-4 py-3 font-semibold text-xs uppercase tracking-wider border-b ${
                      header === "__EMPTY" ? "min-w-[280px]" : "min-w-[140px]"
                    }`}
                  >
                    {header === "__EMPTY" ? "Criteria" : header === "source" ? "Examples" : header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((row, rowIdx) => {
                  const isHeader = isSectionHeader(row);
                  const isMain = isMainSection(row);

                  return (
                    <tr
                      key={rowIdx}
                      className={`border-b last:border-b-0 transition-colors ${
                        isMain
                          ? "bg-primary/8 dark:bg-primary/10"
                          : isHeader
                          ? "bg-muted/50"
                          : "hover-elevate"
                      }`}
                      data-testid={`row-data-${rowIdx}`}
                    >
                      {visibleHeaders.map((header, colIdx) => {
                        const cellValue = String(row[header] ?? "");
                        const isYes = cellValue.includes("Yes");
                        const isNo = cellValue.includes("No");

                        const isCriteriaCol = header === "__EMPTY";

                        return (
                          <td
                            key={colIdx}
                            className={`px-4 py-4 ${
                              isMain && isCriteriaCol
                                ? "font-bold text-foreground"
                                : isHeader && isCriteriaCol
                                ? "font-semibold text-foreground/90"
                                : isCriteriaCol
                                ? "text-foreground"
                                : isYes
                                ? "text-chart-2 font-medium"
                                : isNo
                                ? "text-destructive/70"
                                : "text-muted-foreground"
                            }`}
                            data-testid={`cell-${rowIdx}-${colIdx}`}
                          >
                            {cellValue}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={visibleHeaders.length}
                    className="px-4 py-16 text-center text-muted-foreground"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Search className="h-8 w-8 opacity-30" />
                      <p className="font-medium">No results found</p>
                      <p className="text-sm">Try adjusting your search terms</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
