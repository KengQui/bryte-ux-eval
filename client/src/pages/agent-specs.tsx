import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Trash2, Eye, Edit2, FileText, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Chatbot } from "@/components/chatbot";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { AgentSpec, ExcelData, ChatMessage } from "@shared/schema";

interface AgentSpecsProps {
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
}

export default function AgentSpecs({ chatOpen, setChatOpen }: AgentSpecsProps) {
  const { toast } = useToast();
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [selectedSpec, setSelectedSpec] = useState<AgentSpec | null>(null);
  const [uploadForm, setUploadForm] = useState({ name: "", file: null as File | null });
  const [editForm, setEditForm] = useState({ name: "", file: null as File | null });

  const { data: specsResponse, isLoading } = useQuery<{ success: boolean; data: AgentSpec[] }>({
    queryKey: ["/api/agent-specs"],
  });

  const specs = specsResponse?.data || [];

  const { data: frameworkData } = useQuery<ExcelData | null>({
    queryKey: ["/api/framework"],
    retry: false,
    refetchOnWindowFocus: false,
  });

  const { data: chatHistoryResponse } = useQuery<{ success: boolean; data: ChatMessage[] }>({
    queryKey: ["/api/chat/history"],
    retry: false,
    refetchOnWindowFocus: false,
  });

  const messages = chatHistoryResponse?.data || [];

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; file: File }) => {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("specFile", data.file);
      const response = await fetch("/api/agent-specs", { method: "POST", body: formData });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create agent spec");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/agent-specs"] });
      setUploadDialogOpen(false);
      setUploadForm({ name: "", file: null });
      toast({ title: "Agent Spec Created", description: "The agent specification has been uploaded successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Upload Failed", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { id: string; name?: string; file?: File }) => {
      const formData = new FormData();
      if (data.name) formData.append("name", data.name);
      if (data.file) formData.append("specFile", data.file);
      const response = await fetch(`/api/agent-specs/${data.id}`, { method: "PUT", body: formData });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update agent spec");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/agent-specs"] });
      setEditDialogOpen(false);
      setSelectedSpec(null);
      setEditForm({ name: "", file: null });
      toast({ title: "Agent Spec Updated", description: "The agent specification has been updated successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Update Failed", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/agent-specs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/agent-specs"] });
      toast({ title: "Deleted", description: "Agent spec has been removed." });
    },
    onError: (error: Error) => {
      toast({ title: "Delete Failed", description: error.message, variant: "destructive" });
    },
  });

  const handleUpload = () => {
    if (!uploadForm.name || !uploadForm.file) return;
    createMutation.mutate({ name: uploadForm.name, file: uploadForm.file });
  };

  const handleUpdate = () => {
    if (!selectedSpec) return;
    updateMutation.mutate({
      id: selectedSpec.id,
      name: editForm.name || undefined,
      file: editForm.file || undefined,
    });
  };

  const handleSendMessage = (message: string) => {
    apiRequest("POST", "/api/chat", { message, context: frameworkData }).then(() => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/history"] });
    });
  };

  return (
    <div className="flex h-full bg-background">
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-lg font-semibold">Agent Specifications</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Upload agent specification documents for domain-specific evaluation during video analysis.
              </p>
            </div>
            <Button onClick={() => setUploadDialogOpen(true)} data-testid="button-upload-spec">
              <Plus className="h-4 w-4 mr-2" />
              Add Spec
            </Button>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : specs.length === 0 ? (
            <Card className="border-card-border">
              <CardContent className="py-12 text-center">
                <FileText className="h-10 w-10 mx-auto text-muted-foreground/40 mb-3" />
                <p className="font-medium text-muted-foreground">No agent specifications yet</p>
                <p className="text-sm text-muted-foreground mt-1">Upload a specification document to get started.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {specs.map((spec) => (
                <Card key={spec.id} className="border-card-border">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{spec.name}</p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="text-xs text-muted-foreground">
                            Uploaded {new Date(spec.uploadDate).toLocaleDateString()}
                          </span>
                          <Badge variant="secondary" className="text-xs">
                            {spec.specContent.length.toLocaleString()} chars
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedSpec(spec);
                            setPreviewDialogOpen(true);
                          }}
                          data-testid={`button-preview-${spec.id}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedSpec(spec);
                            setEditForm({ name: spec.name, file: null });
                            setEditDialogOpen(true);
                          }}
                          data-testid={`button-edit-${spec.id}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteMutation.mutate(spec.id)}
                          data-testid={`button-delete-${spec.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {chatOpen && (
        <div className="w-[400px] bg-background border-l flex flex-col shrink-0">
          <div className="px-4 py-3 border-b flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">AI Assistant</h2>
            <Button variant="ghost" size="icon" onClick={() => setChatOpen(false)} data-testid="button-close-chat">
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex-1 overflow-hidden">
            <Chatbot
              messages={messages}
              onSendMessage={handleSendMessage}
              hasFrameworkData={!!frameworkData}
            />
          </div>
        </div>
      )}

      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Agent Specification</DialogTitle>
            <DialogDescription>
              Upload a document containing agent specifications for domain-specific evaluation.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="spec-name">Name</Label>
              <Input
                id="spec-name"
                value={uploadForm.name}
                onChange={(e) => setUploadForm({ ...uploadForm, name: e.target.value })}
                placeholder="e.g. Pay Period Agent Spec"
                data-testid="input-spec-name"
              />
            </div>
            <div>
              <Label htmlFor="spec-file">Specification Document</Label>
              <Input
                id="spec-file"
                type="file"
                accept=".txt,.doc,.docx,.pdf,.md,.json"
                onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files?.[0] || null })}
                data-testid="input-spec-file"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Supports .txt, .md, .json, .doc, .docx, .pdf
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUploadDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleUpload}
              disabled={!uploadForm.name || !uploadForm.file || createMutation.isPending}
              data-testid="button-submit-upload"
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : "Upload"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Agent Specification</DialogTitle>
            <DialogDescription>Update the name or replace the specification document.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-spec-name">Name</Label>
              <Input
                id="edit-spec-name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                data-testid="input-edit-spec-name"
              />
            </div>
            <div>
              <Label htmlFor="edit-spec-file">Replace Document (Optional)</Label>
              <Input
                id="edit-spec-file"
                type="file"
                accept=".txt,.doc,.docx,.pdf,.md,.json"
                onChange={(e) => setEditForm({ ...editForm, file: e.target.files?.[0] || null })}
                data-testid="input-edit-spec-file"
              />
              <p className="text-xs text-muted-foreground mt-1">Leave empty to keep the current document</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleUpdate}
              disabled={updateMutation.isPending}
              data-testid="button-submit-update"
            >
              {updateMutation.isPending ? "Updating..." : "Update"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>{selectedSpec?.name}</DialogTitle>
            <DialogDescription>Specification document preview</DialogDescription>
          </DialogHeader>
          <div className="overflow-y-auto max-h-[60vh]">
            <Textarea
              value={selectedSpec?.specContent || ""}
              readOnly
              className="min-h-[400px] font-mono text-sm"
              data-testid="textarea-spec-preview"
            />
          </div>
          <DialogFooter>
            <Button onClick={() => setPreviewDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
