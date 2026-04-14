import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, ExternalLink } from "lucide-react";

const MEDIUM_ARTICLE_URL = "https://medium.com/@adedayoagarau/designing-a-model-content-brief-for-multi-agent-ai-systems-f808e9bd0f8b";
const DOC_DOWNLOAD_URL = "/downloads/Bryte_Behavior_Training_R105.docx";

export default function References() {
  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6" data-testid="page-references">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-references-title">
          References
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl" data-testid="text-references-description">
          This UX evaluation framework is built on the following two source materials. Together they define the conversation design principles and multi-agent coordination patterns that the framework evaluates against.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card data-testid="card-reference-doc">
          <CardHeader>
            <CardTitle className="text-base">Bryte Behavior Training (R105)</CardTitle>
            <CardDescription>
              Internal design document defining Phase 1 behavior principles for recovery management, state management, turn management, and empathy management.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <a href={DOC_DOWNLOAD_URL} download>
              <Button variant="outline" data-testid="button-download-doc">
                <Download className="h-4 w-4 mr-2" />
                Download Document
              </Button>
            </a>
          </CardContent>
        </Card>

        <Card data-testid="card-reference-article">
          <CardHeader>
            <CardTitle className="text-base">Model Content Brief for Multi-Agent AI Systems</CardTitle>
            <CardDescription>
              Medium article covering conversation design patterns and evaluation criteria for multi-agent AI systems.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <a href={MEDIUM_ARTICLE_URL} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" data-testid="button-open-article">
                <ExternalLink className="h-4 w-4 mr-2" />
                Read Article
              </Button>
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
