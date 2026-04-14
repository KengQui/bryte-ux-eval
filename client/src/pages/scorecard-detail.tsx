import { useState, useMemo } from "react";
import { useParams, Link } from "wouter";
import { ArrowLeft, BookMarked } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExamplePanel, type SelectedCriterion } from "@/components/example-panel";
import { scorecards } from "@/data/scorecards";

export default function ScorecardDetailPage() {
  const params = useParams<{ id: string }>();
  const scorecardId = parseInt(params.id || "0", 10);
  const scorecard = scorecards.find((s) => s.id === scorecardId);
  const [selectedCriterion, setSelectedCriterion] = useState<SelectedCriterion | null>(null);

  const specificCriteria = useMemo(
    () => scorecard?.criteria.filter((c) => c.category === "Scorecard-Specific") ?? [],
    [scorecard]
  );
  const commonCriteria = useMemo(
    () => scorecard?.criteria.filter((c) => c.category === "Applies to All") ?? [],
    [scorecard]
  );

  const hasPanelOpen = selectedCriterion !== null;

  if (!scorecard) {
    return (
      <div className="flex-1 p-6 flex flex-col items-center justify-center text-center" data-testid="page-scorecard-not-found">
        <h2 className="text-xl font-semibold mb-2">Scorecard not found</h2>
        <p className="text-sm text-muted-foreground mb-4">The scorecard you're looking for doesn't exist.</p>
        <Link href="/scorecards">
          <Button variant="outline" data-testid="button-back-to-scorecards">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Scorecards
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden" data-testid="page-scorecard-detail">
      <div
        className="flex-1 overflow-y-auto p-6 space-y-6 min-w-0 transition-[margin] duration-200"
        style={hasPanelOpen ? { marginRight: "400px" } : undefined}
      >
        <Link href="/scorecards" data-testid="link-back-scorecards">
          <span className="text-sm text-muted-foreground cursor-pointer inline-flex items-center gap-1">
            <ArrowLeft className="h-4 w-4" />
            Back to Scorecards
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-scorecard-title">
              {scorecard.conversationType}
            </h1>
            <Badge variant="secondary" data-testid="text-criteria-count">
              {scorecard.criteria.length} criteria
            </Badge>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-muted-foreground tracking-wider border-b pb-2" data-testid="text-specific-heading">
              Scorecard-specific criteria
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" data-testid="table-specific-criteria">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 pl-3 pr-4 font-medium min-w-[200px] text-[12px] text-[#616161]">Criteria</th>
                    <th className="text-left py-2 pr-4 min-w-[200px] text-[#616161] text-[12px] font-medium">R105</th>
                    <th className="text-left py-2 font-medium whitespace-nowrap pl-2 w-[50px] text-[12px] text-[#616161]">E.g.</th>
                  </tr>
                </thead>
                <tbody>
                  {renderCriteriaRows(specificCriteria, selectedCriterion, setSelectedCriterion)}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-2 mt-10">
            <h2 className="text-sm text-muted-foreground tracking-wider border-b pb-2 font-bold" data-testid="text-common-heading">Applies to all score cards</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" data-testid="table-common-criteria">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 pl-3 pr-4 font-medium min-w-[200px] text-[12px] text-[#616161]">Criteria</th>
                    <th className="text-left py-2 pr-4 min-w-[200px] text-[#616161] text-[12px] font-medium">R105</th>
                    <th className="text-left py-2 font-medium whitespace-nowrap pl-2 w-[50px] text-[12px] text-[#616161]">E.g.</th>
                  </tr>
                </thead>
                <tbody>
                  {renderCriteriaRows(commonCriteria, selectedCriterion, setSelectedCriterion)}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      {selectedCriterion && (
        <ExamplePanel
          criterion={selectedCriterion}
          onClose={() => setSelectedCriterion(null)}
        />
      )}
    </div>
  );
}

function renderCriteriaRows(
  criteria: Array<{ criterion: string; principle: string; subsection: string; r105: string; goal: string; category: string }>,
  selectedCriterion: SelectedCriterion | null,
  setSelectedCriterion: (c: SelectedCriterion | null) => void
) {
  let lastSubsection = "";

  return criteria.flatMap((c, i) => {
    const isSelected = selectedCriterion?.criterionName === c.criterion;
    const showSubHeader = c.subsection && c.subsection !== lastSubsection;
    lastSubsection = c.subsection;
    const rows = [];

    if (showSubHeader) {
      rows.push(
        <tr key={`sub-${c.subsection}-${i}`} className="font-semibold bg-muted/50">
          <td className="py-3.5 text-[12px] pl-[12px] pr-[12px]" colSpan={3}>{c.subsection}</td>
        </tr>
      );
    }

    rows.push(
      <tr
        key={`${c.criterion}-${i}`}
        className={`group ${isSelected ? "bg-accent/50" : "hover:bg-muted/30"}`}
        data-testid={`row-criterion-${i}`}
      >
        <td className="py-3.5 pl-3 pr-4 align-top">{c.criterion}</td>
        <td className="py-3.5 pr-4 align-top text-muted-foreground">{c.r105}</td>
        <td className="py-3.5 pl-2 align-top text-left">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 shrink-0"
            onClick={() =>
              setSelectedCriterion(
                isSelected
                  ? null
                  : {
                      criterionName: c.criterion,
                      category: c.principle,
                      phase1Value: c.r105,
                      goalValue: c.goal,
                    }
              )
            }
            data-testid={`button-example-${i}`}
          >
            <BookMarked className={`h-4 w-4 ${isSelected ? "text-primary" : "text-purple-500"}`} />
          </Button>
        </td>
      </tr>
    );

    return rows;
  });
}
