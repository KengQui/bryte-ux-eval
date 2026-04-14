import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { scorecards } from "@/data/scorecards";

export default function ScorecardsPage() {
  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6" data-testid="page-scorecards">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-scorecards-title">Scorecards</h1>
        <p className="text-sm text-muted-foreground">
          Evaluation scorecards organized by conversation type
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="grid-scorecards">
        {scorecards.map((sc) => (
          <Link key={sc.id} href={`/scorecards/${sc.id}`} data-testid={`link-scorecard-${sc.id}`}>
            <Card className="hover-elevate cursor-pointer h-full transition-colors" data-testid={`card-scorecard-${sc.id}`}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base" data-testid={`text-scorecard-name-${sc.id}`}>{sc.conversationType}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-muted-foreground text-[12px]" data-testid={`text-scorecard-description-${sc.id}`}>{sc.description}</p>
                <Badge variant="secondary" data-testid={`badge-type-${sc.id}`}>{sc.criteria.length} criteria</Badge>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
