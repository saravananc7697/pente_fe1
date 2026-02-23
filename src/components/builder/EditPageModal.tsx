import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useUpdatePage } from '@/hooks/api';
import { useParams } from 'react-router-dom';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Upload, FileText, Loader2, X, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { projectsService } from '@/services/projects.service';

interface EditPageModalProps {
  isOpen: boolean;
  onClose: () => void;
  page: { id: string; name: string; slug: string } | null;
  onPageUpdated: (page: { id: string; name: string; slug: string }) => void;
}

export const EditPageModal: React.FC<EditPageModalProps> = ({
  isOpen,
  onClose,
  page,
  onPageUpdated,
}) => {
  const [pageName, setPageName] = useState('');
  const [pageSlug, setPageSlug] = useState('');
  const [extractedText, setExtractedText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { projectId } = useParams<{ projectId: string }>();

  // Update page mutation
  const updatePageMutation = useUpdatePage(
    projectId || '',
    page?.id || '',
    {
      onSuccess: (response) => {
        if (response.success) {
          toast({
            title: 'Page updated',
            description: `"${pageName}" has been updated successfully.`,
          });

          onPageUpdated({
            id: page!.id,
            name: pageName,
            slug: pageSlug,
          });

          handleClose();
        } else {
          toast({
            title: 'Update failed',
            description: response.message || 'Failed to update the page.',
            variant: 'destructive',
          });
        }
      },
      onError: (error) => {
        console.error('Error updating page:', error);
        toast({
          title: 'Update failed',
          description: 'Failed to update the page. Please try again.',
          variant: 'destructive',
        });
      },
    }
  );

  // Load page data function
  const loadPageData = useCallback(async () => {
    if (!page) return;
    
    setIsLoading(true);
    // For now, just use the page data passed in
    // In a full implementation, you would fetch detailed page data from the API
    setPageName(page.name);
    setPageSlug(page.slug);
    setExtractedText('');
    setIsLoading(false);
  }, [page]);

  // Load page data when modal opens
  useEffect(() => {
    if (isOpen && page) {
      loadPageData();
    }
  }, [isOpen, page, loadPageData]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (!validTypes.includes(file.type)) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a PDF or Word document (.pdf, .doc, .docx)',
        variant: 'destructive',
      });
      return;
    }

    setSelectedFile(file);
    setIsProcessing(true);

    try {
      const text = await extractTextFromFile(file);
      setExtractedText(text);

      toast({
        title: 'File processed',
        description: 'Text has been extracted from the document.',
      });
    } catch (error) {
      console.error('Error processing file:', error);
      toast({
        title: 'Processing failed',
        description: 'Failed to extract text from the document.',
        variant: 'destructive',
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
          
          if (file.type === 'application/pdf') {
            resolve(`[PDF Content from: ${file.name}]\n\nNote: For full PDF text extraction, a PDF parsing library would be integrated. The file has been uploaded and stored.`);
          } else if (file.type.includes('word') || file.type.includes('document')) {
            resolve(`[Word Document Content from: ${file.name}]\n\nNote: For full Word document text extraction, a document parsing library would be integrated. The file has been uploaded and stored.`);
          } else if (typeof content === 'string') {
            resolve(content);
          } else {
            resolve('');
          }
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      
      if (file.type === 'text/plain') {
        reader.readAsText(file);
      } else {
        reader.readAsArrayBuffer(file);
      }
    });
  };

  const handleReupload = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = async () => {
    if (!page || !projectId) return;

    if (!pageName.trim()) {
      toast({
        title: 'Name required',
        description: 'Please enter a page name.',
        variant: 'destructive',
      });
      return;
    }

    if (!pageSlug.trim()) {
      toast({
        title: 'Slug required',
        description: 'Please enter a page slug.',
        variant: 'destructive',
      });
      return;
    }

    // Call the update page API
    updatePageMutation.mutate({
      title: pageName,
      slug: pageSlug,
    });
  };

  const handleClose = () => {
    setPageName('');
    setPageSlug('');
    setExtractedText('');
    setSelectedFile(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Page</DialogTitle>
          <DialogDescription>
            Update page details or upload a new document to replace the content.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={24} className="animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-4 py-4">
            {/* Page Name */}
            <div className="space-y-2">
              <Label htmlFor="edit-page-name">Page Name</Label>
              <Input
                id="edit-page-name"
                value={pageName}
                onChange={(e) => {
                  setPageName(e.target.value);
                  setPageSlug(e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''));
                }}
                placeholder="e.g., About Us"
              />
            </div>

            {/* Page Slug */}
            <div className="space-y-2">
              <Label htmlFor="edit-page-slug">URL Slug</Label>
              <Input
                id="edit-page-slug"
                value={pageSlug}
                onChange={(e) => setPageSlug(e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''))}
                placeholder="e.g., about-us"
              />
            </div>

            {/* File Upload */}
            {/* <div className="space-y-2">
              <Label>Upload New Document (Optional)</Label>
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
              <Label htmlFor="edit-extracted-text">Page Content</Label>
              <Textarea
                id="edit-extracted-text"
                value={extractedText}
                onChange={(e) => setExtractedText(e.target.value)}
                placeholder="Page content will appear here. You can edit it manually."
                className="min-h-[200px] font-mono text-sm"
              />
            </div> */}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={updatePageMutation.isPending || isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={updatePageMutation.isPending || isProcessing || isLoading}>
            {updatePageMutation.isPending ? (
              <>
                <Loader2 size={14} className="mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              'Update Page'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditPageModal;
