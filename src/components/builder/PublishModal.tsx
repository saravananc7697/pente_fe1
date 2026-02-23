import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Copy, Check, FileJson, FileCode } from 'lucide-react';
import { PageStructure, DEFAULT_BREAKPOINTS } from '@/types/builder';
import { useState } from 'react';
import { generatePageCSS } from '@/utils/cssGenerator';
import { DesignSystemVariables } from './DesignSystemPanel';
import { designSystemToStyleTag } from '@/components/renderer/utils';

interface PublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  page: PageStructure | null;
  designSystem?: DesignSystemVariables;
}

export const PublishModal: React.FC<PublishModalProps> = ({ 
  isOpen, 
  onClose, 
  page,
  designSystem,
}) => {
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedCss, setCopiedCss] = useState(false);
  const [activeTab, setActiveTab] = useState('json');

  const pageJson = page ? JSON.stringify(page, null, 2) : '{}';
  
  // Generate CSS from the page structure
  const generateCss = () => {
    if (!page?.rootNode) return '/* No page content */';
    
    const parts: string[] = [];
    
    // Add design system variables
    if (designSystem) {
      parts.push('/* Design System Variables */');
      parts.push(designSystemToStyleTag(designSystem));
      parts.push('');
    }
    
    // Add page styles
    parts.push('/* Page Styles */');
    parts.push(generatePageCSS(page.rootNode, DEFAULT_BREAKPOINTS));
    
    return parts.join('\n');
  };
  
  const pageCSS = generateCss();

  const handleCopyJson = async () => {
    await navigator.clipboard.writeText(pageJson);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleCopyCss = async () => {
    await navigator.clipboard.writeText(pageCSS);
    setCopiedCss(true);
    setTimeout(() => setCopiedCss(false), 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span>Export - {page?.name || 'Untitled'}</span>
          </DialogTitle>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="json" className="gap-2">
              <FileJson size={16} />
              JSON
            </TabsTrigger>
            <TabsTrigger value="css" className="gap-2">
              <FileCode size={16} />
              CSS
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="json" className="flex-1 flex flex-col overflow-hidden m-0 mt-4">
            <div className="flex justify-end mb-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyJson}
                className="flex items-center gap-2"
              >
                {copiedJson ? <Check size={16} /> : <Copy size={16} />}
                {copiedJson ? 'Copied!' : 'Copy JSON'}
              </Button>
            </div>
            <div className="flex-1 overflow-auto bg-muted rounded-lg p-4">
              <pre className="text-xs font-mono text-foreground whitespace-pre-wrap break-all">
                {pageJson}
              </pre>
            </div>
          </TabsContent>
          
          <TabsContent value="css" className="flex-1 flex flex-col overflow-hidden m-0 mt-4">
            <div className="flex justify-end mb-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyCss}
                className="flex items-center gap-2"
              >
                {copiedCss ? <Check size={16} /> : <Copy size={16} />}
                {copiedCss ? 'Copied!' : 'Copy CSS'}
              </Button>
            </div>
            <div className="flex-1 overflow-auto bg-muted rounded-lg p-4">
              <pre className="text-xs font-mono text-foreground whitespace-pre-wrap break-all">
                {pageCSS}
              </pre>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Include this CSS in your production site along with the HTML rendered from the JSON structure.
            </p>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default PublishModal;
