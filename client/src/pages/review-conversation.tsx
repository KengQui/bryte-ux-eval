import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Upload, CheckCircle2, Star, X, History, Trash2, Video, Loader2, FileVideo } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { VideoAnalysisResult, CriterionEvaluation, ExcelData, SavedVideoAnalysis, AgentSpec } from "@shared/schema";

type AnalysisStage = "idle" | "uploading" | "compressing" | "analyzing" | "completed" | "error";

function milestoneLabel(m: number | undefined): string {
  if (m === 1) return "R105";
  if (m === 2) return "Goal";
  return `Milestone ${m}`;
}

export default function ReviewConversation() {
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [milestone, setMilestone] = useState<string>("1");
  const [selectedAgentSpecId, setSelectedAgentSpecId] = useState<string>("none");
  const [stage, setStage] = useState<AnalysisStage>("idle");
  const [results, setResults] = useState<VideoAnalysisResult | null>(null);
  const [viewingAnalysis, setViewingAnalysis] = useState<SavedVideoAnalysis | null>(null);

  const { data: frameworkData } = useQuery<ExcelData | null>({
    queryKey: ["/api/framework"],
    retry: false,
    refetchOnWindowFocus: false,
  });

  const { data: savedAnalysesResponse } = useQuery<{ success: boolean; data: SavedVideoAnalysis[] }>({
    queryKey: ["/api/video/analyses"],
    retry: false,
    refetchOnWindowFocus: false,
  });

  const savedAnalyses = savedAnalysesResponse?.data || [];

  const { data: agentSpecsResponse } = useQuery<{ success: boolean; data: AgentSpec[] }>({
    queryKey: ["/api/agent-specs"],
    retry: false,
    refetchOnWindowFocus: false,
  });

  const agentSpecs = agentSpecsResponse?.data || [];

  const analyzeMutation = useMutation({
    mutationFn: async ({ file, milestone, agentSpecId }: { file: File; milestone: number; agentSpecId?: string }) => {
      const formData = new FormData();
      formData.append("video", file);
      formData.append("milestone", milestone.toString());
      if (agentSpecId) formData.append("agentSpecId", agentSpecId);

      setStage("uploading");
      const stageTimer = setTimeout(() => setStage("compressing"), 3000);
      const analyzeTimer = setTimeout(() => setStage("analyzing"), 10000);

      try {
        const response = await fetch("/api/video/analyze", {
          method: "POST",
          body: formData,
        });

        clearTimeout(stageTimer);
        clearTimeout(analyzeTimer);

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Failed to analyze video");
        }

        return (await response.json()) as VideoAnalysisResult;
      } catch (error) {
        clearTimeout(stageTimer);
        clearTimeout(analyzeTimer);
        throw error;
      }
    },
    onSuccess: (data) => {
      setStage("completed");
      setResults(data);
      queryClient.invalidateQueries({ queryKey: ["/api/video/analyses"] });
      toast({ title: "Analysis Complete", description: "Video analysis finished successfully." });
    },
    onError: (error: Error) => {
      setStage("error");
      toast({ title: "Analysis Failed", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/video/analyses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/video/analyses"] });
      toast({ title: "Deleted", description: "Analysis has been removed." });
    },
  });

  const handleAnalyze = () => {
    if (!selectedFile) return;
    analyzeMutation.mutate({
      file: selectedFile,
      milestone: parseInt(milestone),
      agentSpecId: selectedAgentSpecId !== "none" ? selectedAgentSpecId : undefined,
    });
  };

  const getStageProgress = () => {
    switch (stage) {
      case "uploading": return 25;
      case "compressing": return 50;
      case "analyzing": return 75;
      case "completed": return 100;
      default: return 0;
    }
  };

  const getStageLabel = () => {
    switch (stage) {
      case "uploading": return "Uploading video...";
      case "compressing": return "Compressing video...";
      case "analyzing": return "AI is analyzing the conversation...";
      case "completed": return "Analysis complete";
      case "error": return "Analysis failed";
      default: return "";
    }
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return "text-chart-2";
    if (rating >= 3) return "text-chart-4";
    return "text-destructive";
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-3.5 w-3.5 ${i < rating ? "fill-current text-chart-4" : "text-muted-foreground/30"}`}
      />
    ));
  };

  const renderEvaluations = (evaluations: CriterionEvaluation[]) => {
    const avg = evaluations.length > 0
      ? (evaluations.reduce((sum, e) => sum + e.rating, 0) / evaluations.length).toFixed(1)
      : "0";

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className={`text-2xl font-bold ${getRatingColor(parseFloat(avg))}`}>{avg}</div>
            <div>
              <p className="text-sm font-medium">Average Rating</p>
              <p className="text-xs text-muted-foreground">{evaluations.length} criteria evaluated</p>
            </div>
          </div>
        </div>
        <Separator />
        <div className="space-y-3">
          {evaluations.map((evaluation, idx) => (
            <Card key={idx} className="border-card-border">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{evaluation.criterion}</p>
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{evaluation.feedback}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {renderStars(evaluation.rating)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-full bg-background">
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card className="border-card-border">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Video className="h-5 w-5 text-primary" />
                Upload AI Conversation Recording
              </CardTitle>
              <CardDescription>
                Upload a screen recording of an AI agent conversation to evaluate against the framework criteria.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Evaluation Level</label>
                  <Select value={milestone} onValueChange={setMilestone}>
                    <SelectTrigger data-testid="select-milestone">
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">R105</SelectItem>
                      <SelectItem value="2">Goal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-1.5 block">Agent Spec (Optional)</label>
                  <Select value={selectedAgentSpecId} onValueChange={setSelectedAgentSpecId}>
                    <SelectTrigger data-testid="select-agent-spec">
                      <SelectValue placeholder="No agent spec" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No agent spec</SelectItem>
                      {agentSpecs.map(spec => (
                        <SelectItem key={spec.id} value={spec.id}>{spec.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div
                className="border-2 border-dashed rounded-md p-8 text-center cursor-pointer hover-elevate transition-colors"
                onClick={() => document.getElementById("video-upload")?.click()}
                data-testid="dropzone-video"
              >
                <input
                  id="video-upload"
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  data-testid="input-video-upload"
                />
                {selectedFile ? (
                  <div className="flex items-center justify-center gap-2">
                    <FileVideo className="h-5 w-5 text-primary" />
                    <span className="text-sm font-medium">{selectedFile.name}</span>
                    <span className="text-xs text-muted-foreground">
                      ({(selectedFile.size / 1024 / 1024).toFixed(1)} MB)
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Click to upload a video file</p>
                    <p className="text-xs text-muted-foreground">MP4, WebM, MOV up to 500MB</p>
                  </div>
                )}
              </div>

              {stage !== "idle" && stage !== "completed" && stage !== "error" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{getStageLabel()}</span>
                    <span className="text-xs text-muted-foreground">{getStageProgress()}%</span>
                  </div>
                  <Progress value={getStageProgress()} />
                </div>
              )}

              <Button
                onClick={handleAnalyze}
                disabled={!selectedFile || analyzeMutation.isPending}
                className="w-full"
                data-testid="button-analyze"
              >
                {analyzeMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Video className="h-4 w-4 mr-2" />
                    Analyze Conversation
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {(results || viewingAnalysis) && (
            <Card className="border-card-border">
              <CardHeader>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-chart-2" />
                    {viewingAnalysis ? "Saved Analysis" : "Analysis Results"}
                  </CardTitle>
                  {viewingAnalysis && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setViewingAnalysis(null)}
                    >
                      Close
                    </Button>
                  )}
                </div>
                <CardDescription>
                  {milestoneLabel(viewingAnalysis?.milestone || results?.milestone)} evaluation
                  {(viewingAnalysis?.agentSpecName || results?.agentSpecName) &&
                    ` with ${viewingAnalysis?.agentSpecName || results?.agentSpecName}`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {renderEvaluations(viewingAnalysis?.evaluations || results?.evaluations || [])}
              </CardContent>
            </Card>
          )}

          {savedAnalyses.length > 0 && (
            <Card className="border-card-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <History className="h-5 w-5 text-muted-foreground" />
                  Previous Analyses
                </CardTitle>
                <CardDescription>{savedAnalyses.length} saved analyses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {savedAnalyses.map((analysis) => (
                    <Card key={analysis.id} className="border-card-border">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{analysis.videoFileName}</p>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <Badge variant="secondary" className="text-xs">
                                {milestoneLabel(analysis.milestone)}
                              </Badge>
                              <span className={`text-sm font-medium ${getRatingColor(analysis.averageRating)}`}>
                                {analysis.averageRating.toFixed(1)} avg
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {new Date(analysis.timestamp).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setViewingAnalysis(analysis)}
                              data-testid={`button-view-analysis-${analysis.id}`}
                            >
                              View
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteMutation.mutate(analysis.id)}
                              data-testid={`button-delete-analysis-${analysis.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
