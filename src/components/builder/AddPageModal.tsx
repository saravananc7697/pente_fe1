import React, { useState, useRef, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText, Loader2, X, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCreatePage } from "@/hooks/api";
interface AddPageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPageAdded: (page: { id: string; name: string; slug: string }) => void;
  projectId?: string;
}

export const AddPageModal: React.FC<AddPageModalProps> = ({
  isOpen,
  onClose,
  onPageAdded,
  projectId,
}) => {
  const [pageName, setPageName] = useState("");
  const [pageSlug, setPageSlug] = useState("");
  const [extractedText, setExtractedText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Create page mutation
  const createPageMutation = useCreatePage(projectId || "", {
    onSuccess: (response) => {
      if (response.success) {
        toast({
          title: "Page created",
          description: `"${pageName}" has been saved successfully.`,
        });

        onPageAdded({
          id: response.data.page.id,
          name: response.data.page.title,
          slug: response.data.page.slug,
        });

        handleCloseAndReset();
      }
    },
    onError: (error) => {
      console.error("Error saving page:", error);
      toast({
        title: "Save failed",
        description: "Failed to save the page. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!validTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF or Word document (.pdf, .doc, .docx)",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
    setIsProcessing(true);

    try {
      // Read file as text (for simple text extraction)
      // For production, you'd want a proper PDF/Word parser
      const text = await extractTextFromFile(file);
      setExtractedText(text);

      // Auto-generate page name from file name
      if (!pageName) {
        const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
        setPageName(nameWithoutExt);
        setPageSlug(
          nameWithoutExt
            .toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^a-z0-9-]/g, ""),
        );
      }

      toast({
        title: "File processed",
        description: "Text has been extracted from the document.",
      });
    } catch (error) {
      console.error("Error processing file:", error);
      toast({
        title: "Processing failed",
        description: "Failed to extract text from the document.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const extractTextFromFile = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = async (e) => {
        try {
          const content = e.target?.result;

          if (file.type === "application/pdf") {
            // For PDF files, we'd need a PDF parsing library
            // For now, we'll show a placeholder message
            // In production, use pdf.js or similar
            resolve(
              `[PDF Content from: ${file.name}]\n\nNote: For full PDF text extraction, a PDF parsing library would be integrated. The file has been uploaded and stored.`,
            );
          } else if (
            file.type.includes("word") ||
            file.type.includes("document")
          ) {
            // For Word documents, extract text from the arraybuffer
            // For now, show a placeholder
            // In production, use mammoth.js or similar
            resolve(
              `[Word Document Content from: ${file.name}]\n\nNote: For full Word document text extraction, a document parsing library would be integrated. The file has been uploaded and stored.`,
            );
          } else if (typeof content === "string") {
            resolve(content);
          } else {
            resolve("");
          }
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error("Failed to read file"));

      if (file.type === "text/plain") {
        reader.readAsText(file);
      } else {
        reader.readAsArrayBuffer(file);
      }
    });
  };

  const handleReupload = () => {
    setSelectedFile(null);
    setExtractedText("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSave = async () => {
    if (!pageName.trim()) {
      toast({
        title: "Name required",
        description: "Please enter a page name.",
        variant: "destructive",
      });
      return;
    }

    createPageMutation.mutate({
      title: pageName,
      slug: pageSlug || pageName.toLowerCase().replace(/\s+/g, "-"),
    });
  };

  const handleCloseAndReset = () => {
    setPageName("");
    setPageSlug("");
    setExtractedText("");
    setSelectedFile(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleCloseAndReset}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Page</DialogTitle>
          <DialogDescription>
            Upload a PDF or Word document to extract content, or create an empty
            page.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Page Name */}
          <div className="space-y-2">
            <Label htmlFor="page-name">Page Name</Label>
            <Input
              id="page-name"
              value={pageName}
              onChange={(e) => {
                setPageName(e.target.value);
                setPageSlug(
                  e.target.value
                    .toLowerCase()
                    .replace(/\s+/g, "-")
                    .replace(/[^a-z0-9-]/g, ""),
                );
              }}
              placeholder="e.g., About Us"
            />
          </div>

          {/* Page Slug */}
          <div className="space-y-2">
            <Label htmlFor="page-slug">URL Slug</Label>
            <Input
              id="page-slug"
              value={pageSlug}
              onChange={(e) =>
                setPageSlug(
                  e.target.value
                    .toLowerCase()
                    .replace(/\s+/g, "-")
                    .replace(/[^a-z0-9-]/g, ""),
                )
              }
              placeholder="Leave empty for index/home page"
            />
          </div>

          {/* File Upload */}
          {/* <div className="space-y-2">
            <Label>Upload Document (Optional)</Label>
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center transition-colors hover:border-primary/50">
              {selectedFile ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText size={20} className="text-primary" />
                    <span className="text-sm font-medium">{selectedFile.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleReupload}
                      disabled={isProcessing}
                    >
                      <RefreshCw size={14} className="mr-1" />
                      Reupload
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleReupload}
                      disabled={isProcessing}
                    >
                      <X size={14} />
                    </Button>
                  </div>
                </div>
              ) : (
                <label className="cursor-pointer">
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileSelect}
                    disabled={isProcessing}
                  />
                  {isProcessing ? (
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 size={24} className="animate-spin text-primary" />
                      <span className="text-sm text-muted-foreground">Processing file...</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <Upload size={24} className="text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        Click to upload PDF or Word document
                      </span>
                      <span className="text-xs text-muted-foreground/70">
                        .pdf, .doc, .docx
                      </span>
                    </div>
                  )}
                </label>
              )}
            </div>
          </div> */}

          {/* Extracted Text */}
          {/* <div className="space-y-2">
            <Label htmlFor="extracted-text">Extracted Content</Label>
            <Textarea
              id="extracted-text"
              value={extractedText}
              onChange={(e) => setExtractedText(e.target.value)}
              placeholder="Text extracted from uploaded document will appear here. You can also edit it manually."
              className="min-h-[200px] font-mono text-sm"
            />
          </div> */}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleCloseAndReset}
            disabled={createPageMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={createPageMutation.isPending || isProcessing}
          >
            {createPageMutation.isPending ? (
              <>
                <Loader2 size={14} className="mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              "Create Page"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddPageModal;
