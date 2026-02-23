import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Node } from '@/types/builder';
import { toast } from 'sonner';

interface ImportJsonModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRootNode: Node | undefined;
  onApply: (newRootNode: Node) => void;
}

export const ImportJsonModal: React.FC<ImportJsonModalProps> = ({
  isOpen,
  onClose,
  currentRootNode,
  onApply,
}) => {
  const [jsonValue, setJsonValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Initialize with current root node when modal opens
  useEffect(() => {
    if (isOpen && currentRootNode) {
      setJsonValue(JSON.stringify(currentRootNode, null, 2));
      setError(null);
    }
  }, [isOpen, currentRootNode]);

  const handleApply = () => {
    try {
      const parsed = JSON.parse(jsonValue);
      
      // Check if this is a full component export (has root_node property)
      const nodeToApply = parsed.root_node || parsed;
      
      // Basic validation - check if it has required Node properties
      if (!nodeToApply.id || !nodeToApply.nodeType) {
        setError('Invalid node structure: missing required "id" or "nodeType" property');
        return;
      }

      // Warn if design_system was present (it will be ignored)
      if (parsed.design_system) {
        toast.info('Design system data was ignored. Components use the active design system preset.');
      }

      onApply(nodeToApply as Node);
      toast.success('JSON applied successfully');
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
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Import / Edit JSON Structure</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-hidden flex flex-col gap-2 min-h-0">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Edit the component's node tree structure below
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
            className="flex-1 min-h-[400px] font-mono text-xs resize-none"
            placeholder="Paste your JSON here..."
          />
          
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
        </div>
        
        <DialogFooter className="gap-2">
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
