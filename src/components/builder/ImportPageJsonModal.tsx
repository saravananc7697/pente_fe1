import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { PageStructure } from '@/types/builder';
import { toast } from 'sonner';

interface ImportPageJsonModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPage: PageStructure | null;
  onApply: (updatedPage: PageStructure) => void;
}

export const ImportPageJsonModal: React.FC<ImportPageJsonModalProps> = ({
  isOpen,
  onClose,
  currentPage,
  onApply,
}) => {
  const [jsonValue, setJsonValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Initialize with current page when modal opens
  useEffect(() => {
    if (isOpen && currentPage) {
      setJsonValue(JSON.stringify(currentPage, null, 2));
      setError(null);
    }
  }, [isOpen, currentPage]);

  const handleApply = () => {
    try {
      const parsed = JSON.parse(jsonValue);
      
      // Basic validation - check if it has required PageStructure properties
      if (!parsed.id || !parsed.name || !parsed.rootNode) {
        setError('Invalid page structure: missing required properties (id, name, or rootNode)');
        return;
      }

      // Validate rootNode has required Node properties
      if (!parsed.rootNode.id || !parsed.rootNode.nodeType) {
        setError('Invalid root node structure: missing required "id" or "nodeType" property');
        return;
      }

      // Preserve important metadata
      const updatedPage: PageStructure = {
        ...parsed,
        updatedAt: new Date().toISOString(),
      };

      onApply(updatedPage);
      toast.success('Page JSON applied successfully');
      onClose();
    } catch (e) {
      if (e instanceof SyntaxError) {
        setError(`Invalid JSON: ${e.message}`);
      } else {
        setError('Failed to parse JSON');
      }
    }
  };

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(jsonValue);
      setJsonValue(JSON.stringify(parsed, null, 2));
      setError(null);
    } catch (e) {
      if (e instanceof SyntaxError) {
        setError(`Invalid JSON: ${e.message}`);
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl min-h-[80vh] max-h-[85vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>Import / Edit Page JSON Structure</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-hidden flex flex-col gap-2 min-h-0">
          <div className="flex items-center justify-between shrink-0">
            <p className="text-sm text-muted-foreground">
              Edit the page's structure below
            </p>
            <Button variant="outline" size="sm" onClick={handleFormat}>
              Format
            </Button>
          </div>
          
          <Textarea
            value={jsonValue}
            onChange={(e) => {
              setJsonValue(e.target.value);
              setError(null);
            }}
            className="flex-1 min-h-0 font-mono text-xs resize-none"
            placeholder="Paste your page JSON here..."
          />
          
          {error && (
            <p className="text-sm text-destructive shrink-0">{error}</p>
          )}
        </div>
        
        <DialogFooter className="gap-2 shrink-0">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleApply}>
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
