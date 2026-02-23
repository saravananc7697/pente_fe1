import React, { useState, useEffect } from 'react';
import { Node } from '@/types/builder';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getContentAndMediaNodes, getFirstChildContentNodes, ChildrenMode } from './NodeMenu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';

interface AIContentModalProps {
  isOpen: boolean;
  onClose: () => void;
  node: Node | null;
  pageId: string | null;
  childrenMode?: ChildrenMode;
}

interface FieldDescription {
  nodeId: string;
  nodeName: string;
  nodeType: string;
  description: string;
}

interface ContentItem {
  [key: string]: string;
}

interface UniqueNodeData {
  nodeId: string;
  nodeName: string;
  fieldDescriptions: FieldDescription[];
  contentItems: ContentItem[];
}

export const AIContentModal: React.FC<AIContentModalProps> = ({
  isOpen,
  onClose,
  node,
  pageId,
  childrenMode = 'similar',
}) => {
  const { toast } = useToast();
  const [nodeDescription, setNodeDescription] = useState('');
  const [fieldDescriptions, setFieldDescriptions] = useState<FieldDescription[]>([]);
  const [contentItems, setContentItems] = useState<ContentItem[]>([{}]);
  const [uniqueNodesData, setUniqueNodesData] = useState<UniqueNodeData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [usePageData, setUsePageData] = useState(false);

  // Determine if this is a structural node with children
  const hasChildren = node?.children && node.children.length > 1;
  const isSimilarMode = childrenMode === 'similar';

  // Get content nodes based on mode
  const getRelevantContentNodes = (): Node[] => {
    if (!node) return [];
    
    if (isSimilarMode && hasChildren) {
      // Only get content from first child as template
      return getFirstChildContentNodes(node);
    }
    
    return getContentAndMediaNodes(node);
  };

  const contentNodes = getRelevantContentNodes();

  // Get unique children nodes for unique mode
  const getUniqueChildrenWithContent = (): { childNode: Node; contentNodes: Node[] }[] => {
    if (!node || !node.children || childrenMode !== 'unique') return [];
    
    return node.children
      .filter(child => getContentAndMediaNodes(child).length > 0)
      .map(child => ({
        childNode: child,
        contentNodes: getContentAndMediaNodes(child),
      }));
  };

  // Initialize field descriptions for similar mode
  useEffect(() => {
    if (node && isSimilarMode && contentNodes.length > 0) {
      const existingDescriptions = fieldDescriptions.map(fd => fd.nodeId);
      const newDescriptions = contentNodes
        .filter(cn => !existingDescriptions.includes(cn.id))
        .map(cn => ({
          nodeId: cn.id,
          nodeName: cn.meta?.name || cn.nodeType,
          nodeType: cn.nodeType,
          description: '',
        }));
      
      if (newDescriptions.length > 0) {
        setFieldDescriptions(prev => [...prev, ...newDescriptions]);
      }
    }
  }, [node, contentNodes.length, isSimilarMode]);

  // Initialize unique nodes data for unique mode
  useEffect(() => {
    if (node && !isSimilarMode && hasChildren) {
      const childrenWithContent = getUniqueChildrenWithContent();
      
      if (childrenWithContent.length > 0 && uniqueNodesData.length === 0) {
        const initialData: UniqueNodeData[] = childrenWithContent.map(({ childNode, contentNodes: childContentNodes }) => ({
          nodeId: childNode.id,
          nodeName: childNode.meta?.name || childNode.nodeType,
          fieldDescriptions: childContentNodes.map(cn => ({
            nodeId: cn.id,
            nodeName: cn.meta?.name || cn.nodeType,
            nodeType: cn.nodeType,
            description: '',
          })),
          contentItems: [{}],
        }));
        setUniqueNodesData(initialData);
      }
    }
  }, [node, isSimilarMode, hasChildren]);

  // Load existing data when modal opens
  useEffect(() => {
    if (isOpen && node && pageId) {
      loadExistingData();
    }
  }, [isOpen, node, pageId]);

  const loadExistingData = async () => {
    if (!node || !pageId) return;
    
    setIsLoading(true);
    try {
      // Note: AI content endpoints are not yet available in API
      console.log('AI content data would be loaded from:', {
        endpoint: '/ai_content_data',
        params: { page_id: pageId, node_id: node.id }
      });
      
      // Mock data - replace with your API call
      const data: {
        node_description?: string;
        field_descriptions?: Record<string, unknown>;
        content_items?: ContentItem[];
      } | null = null;

      if (data) {
        setNodeDescription(data.node_description || '');
        
        const parsedFieldDescriptions = data.field_descriptions as Record<string, unknown> || {};
        
        // Load usePageData preference
        if (typeof parsedFieldDescriptions._usePageData === 'boolean') {
          setUsePageData(parsedFieldDescriptions._usePageData);
        }
        
        // Check if it's unique mode data (has nested structure)
        if (parsedFieldDescriptions._mode === 'unique' && parsedFieldDescriptions._uniqueData) {
          const savedUniqueData = parsedFieldDescriptions._uniqueData as UniqueNodeData[];
          setUniqueNodesData(savedUniqueData);
        } else {
          // Similar mode - simple key-value descriptions
          const simpleDescriptions = parsedFieldDescriptions as Record<string, string>;
          setFieldDescriptions(contentNodes.map(cn => ({
            nodeId: cn.id,
            nodeName: cn.meta?.name || cn.nodeType,
            nodeType: cn.nodeType,
            description: simpleDescriptions[cn.id] || '',
          })));
        }
        
        // Parse content items
        const parsedContentItems = data.content_items as ContentItem[] || [];
        if (parsedContentItems.length > 0) {
          setContentItems(parsedContentItems);
        }
      }
    } catch (err) {
      console.error('Error loading AI content data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldDescriptionChange = (nodeId: string, description: string) => {
    setFieldDescriptions(prev =>
      prev.map(fd =>
        fd.nodeId === nodeId ? { ...fd, description } : fd
      )
    );
  };

  const handleUniqueFieldDescriptionChange = (parentNodeId: string, fieldNodeId: string, description: string) => {
    setUniqueNodesData(prev =>
      prev.map(und =>
        und.nodeId === parentNodeId
          ? {
              ...und,
              fieldDescriptions: und.fieldDescriptions.map(fd =>
                fd.nodeId === fieldNodeId ? { ...fd, description } : fd
              ),
            }
          : und
      )
    );
  };

  const handleContentItemChange = (index: number, fieldKey: string, value: string) => {
    setContentItems(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [fieldKey]: value };
      return updated;
    });
  };

  const handleUniqueContentItemChange = (parentNodeId: string, itemIndex: number, fieldKey: string, value: string) => {
    setUniqueNodesData(prev =>
      prev.map(und =>
        und.nodeId === parentNodeId
          ? {
              ...und,
              contentItems: und.contentItems.map((item, idx) =>
                idx === itemIndex ? { ...item, [fieldKey]: value } : item
              ),
            }
          : und
      )
    );
  };

  const addContentItem = () => {
    const newItem: ContentItem = {};
    contentNodes.forEach(cn => {
      newItem[cn.id] = '';
    });
    setContentItems(prev => [...prev, newItem]);
  };

  const addUniqueContentItem = (parentNodeId: string) => {
    setUniqueNodesData(prev =>
      prev.map(und =>
        und.nodeId === parentNodeId
          ? {
              ...und,
              contentItems: [...und.contentItems, {}],
            }
          : und
      )
    );
  };

  const removeContentItem = (index: number) => {
    if (contentItems.length > 1) {
      setContentItems(prev => prev.filter((_, i) => i !== index));
    }
  };

  const removeUniqueContentItem = (parentNodeId: string, itemIndex: number) => {
    setUniqueNodesData(prev =>
      prev.map(und =>
        und.nodeId === parentNodeId && und.contentItems.length > 1
          ? {
              ...und,
              contentItems: und.contentItems.filter((_, idx) => idx !== itemIndex),
            }
          : und
      )
    );
  };

  const handleSave = async () => {
    if (!node || !pageId) return;

    setIsSaving(true);
    try {
      let fieldDescriptionsToSave: Record<string, unknown>;
      let contentItemsToSave: ContentItem[];

      if (isSimilarMode || !hasChildren) {
        // Similar mode - simple structure
        fieldDescriptionsToSave = { _usePageData: usePageData };
        fieldDescriptions.forEach(fd => {
          fieldDescriptionsToSave[fd.nodeId] = fd.description;
        });
        contentItemsToSave = contentItems;
      } else {
        // Unique mode - nested structure
        fieldDescriptionsToSave = {
          _mode: 'unique',
          _uniqueData: uniqueNodesData,
          _usePageData: usePageData,
        };
        // Flatten all content items for storage
        contentItemsToSave = uniqueNodesData.flatMap(und => 
          und.contentItems.map(item => ({ ...item, _parentNodeId: und.nodeId }))
        );
      }

      // Note: AI content endpoints are not yet available in API
      console.log('AI content would be saved:', {
        endpoint: 'POST/PUT /ai_content_data',
        data: {
          page_id: pageId,
          node_id: node.id,
          node_description: nodeDescription,
          field_descriptions: fieldDescriptionsToSave,
          content_items: contentItemsToSave,
          is_enabled: true,
        }
      });

      toast({
        title: 'Saved',
        description: 'AI content data saved (API endpoints not yet available).',
      });
      onClose();
    } catch (err) {
      console.error('Error saving AI content data:', err);
      toast({
        title: 'Error',
        description: 'Failed to save AI content data.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getFieldLabel = (nodeType: string): string => {
    switch (nodeType) {
      case 'image':
        return 'Image URL';
      case 'video':
        return 'Video URL';
      case 'audio':
        return 'Audio URL';
      case 'icon':
        return 'Icon Name';
      case 'text':
      case 'heading':
      case 'richText':
        return 'Text Content';
      case 'list':
        return 'List Items';
      default:
        return 'Content';
    }
  };

  if (!node) return null;

  const renderSimilarModeContent = () => (
    <div className="space-y-6">
      {/* Node Description */}
      <div className="space-y-2">
        <Label htmlFor="node-description">Node Description</Label>
        <Textarea
          id="node-description"
          value={nodeDescription}
          onChange={(e) => setNodeDescription(e.target.value)}
          placeholder="Describe what this node/section is about and what kind of content will be displayed..."
          rows={3}
        />
        <p className="text-xs text-muted-foreground">
          This description helps AI understand the context for content generation.
          {hasChildren && isSimilarMode && (
            <span className="block mt-1 text-primary">
              ✓ Descriptions will be mapped to all similar child nodes automatically.
            </span>
          )}
        </p>
      </div>

      <Separator />

      {/* Page Data Usage Consent */}
      <div className="flex items-start space-x-3 p-3 border rounded-lg bg-muted/50">
        <Checkbox
          id="use-page-data"
          checked={usePageData}
          onCheckedChange={(checked) => setUsePageData(checked === true)}
        />
        <div className="space-y-1">
          <Label htmlFor="use-page-data" className="cursor-pointer font-medium">
            Use page data for content recommendations
          </Label>
          <p className="text-xs text-muted-foreground">
            Allow AI to analyze page content and structure to provide more relevant content suggestions.
          </p>
        </div>
      </div>

      <Separator />

      {/* Field Descriptions */}
      <div className="space-y-4">
        <h4 className="font-medium">Field Descriptions</h4>
        <p className="text-sm text-muted-foreground">
          Describe each field to help AI generate appropriate content.
        </p>
        
        {fieldDescriptions.map((field) => (
          <div key={field.nodeId} className="space-y-2">
            <Label htmlFor={`desc-${field.nodeId}`}>
              {field.nodeName} ({field.nodeType})
            </Label>
            <Input
              id={`desc-${field.nodeId}`}
              value={field.description}
              onChange={(e) => handleFieldDescriptionChange(field.nodeId, e.target.value)}
              placeholder={`Describe what ${field.nodeName} should contain...`}
            />
          </div>
        ))}
      </div>

      <Separator />

      {/* Content Items */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium">Content Data</h4>
            <p className="text-sm text-muted-foreground">
              Add sample content items for AI recommendation.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={addContentItem}>
            <Plus size={14} className="mr-1" />
            Add Item
          </Button>
        </div>

        {contentItems.map((item, index) => (
          <div key={index} className="border rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Item {index + 1}</span>
              {contentItems.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeContentItem(index)}
                >
                  <Trash2 size={14} className="text-destructive" />
                </Button>
              )}
            </div>
            
            {fieldDescriptions.map((field) => (
              <div key={field.nodeId} className="space-y-1">
                <Label htmlFor={`item-${index}-${field.nodeId}`} className="text-xs">
                  {field.nodeName} - {getFieldLabel(field.nodeType)}
                </Label>
                <Input
                  id={`item-${index}-${field.nodeId}`}
                  value={item[field.nodeId] || ''}
                  onChange={(e) => handleContentItemChange(index, field.nodeId, e.target.value)}
                  placeholder={`Enter ${getFieldLabel(field.nodeType).toLowerCase()}...`}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  const renderUniqueModeContent = () => (
    <div className="space-y-6">
      {/* Node Description */}
      <div className="space-y-2">
        <Label htmlFor="node-description">Parent Node Description</Label>
        <Textarea
          id="node-description"
          value={nodeDescription}
          onChange={(e) => setNodeDescription(e.target.value)}
          placeholder="Describe what this parent section is about..."
          rows={2}
        />
      </div>

      <Separator />

      {/* Page Data Usage Consent */}
      <div className="flex items-start space-x-3 p-3 border rounded-lg bg-muted/50">
        <Checkbox
          id="use-page-data-unique"
          checked={usePageData}
          onCheckedChange={(checked) => setUsePageData(checked === true)}
        />
        <div className="space-y-1">
          <Label htmlFor="use-page-data-unique" className="cursor-pointer font-medium">
            Use page data for content recommendations
          </Label>
          <p className="text-xs text-muted-foreground">
            Allow AI to analyze page content and structure to provide more relevant content suggestions.
          </p>
        </div>
      </div>

      <Separator />

      {/* Tabs for each unique child */}
      {uniqueNodesData.length > 0 && (
        <Tabs defaultValue={uniqueNodesData[0]?.nodeId} className="w-full">
          <TabsList className="w-full flex-wrap h-auto gap-1">
            {uniqueNodesData.map((und) => (
              <TabsTrigger key={und.nodeId} value={und.nodeId} className="text-xs">
                {und.nodeName}
              </TabsTrigger>
            ))}
          </TabsList>

          {uniqueNodesData.map((und) => (
            <TabsContent key={und.nodeId} value={und.nodeId} className="space-y-4 mt-4">
              {/* Field Descriptions for this child */}
              <div className="space-y-3">
                <h4 className="font-medium text-sm">Field Descriptions</h4>
                {und.fieldDescriptions.map((field) => (
                  <div key={field.nodeId} className="space-y-1">
                    <Label htmlFor={`desc-${und.nodeId}-${field.nodeId}`} className="text-xs">
                      {field.nodeName} ({field.nodeType})
                    </Label>
                    <Input
                      id={`desc-${und.nodeId}-${field.nodeId}`}
                      value={field.description}
                      onChange={(e) => handleUniqueFieldDescriptionChange(und.nodeId, field.nodeId, e.target.value)}
                      placeholder={`Describe what ${field.nodeName} should contain...`}
                    />
                  </div>
                ))}
              </div>

              <Separator />

              {/* Content Items for this child */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-sm">Content Data</h4>
                  <Button variant="outline" size="sm" onClick={() => addUniqueContentItem(und.nodeId)}>
                    <Plus size={14} className="mr-1" />
                    Add
                  </Button>
                </div>

                {und.contentItems.map((item, index) => (
                  <div key={index} className="border rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium">Item {index + 1}</span>
                      {und.contentItems.length > 1 && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => removeUniqueContentItem(und.nodeId, index)}
                        >
                          <Trash2 size={12} className="text-destructive" />
                        </Button>
                      )}
                    </div>
                    
                    {und.fieldDescriptions.map((field) => (
                      <div key={field.nodeId} className="space-y-1">
                        <Label htmlFor={`item-${und.nodeId}-${index}-${field.nodeId}`} className="text-xs">
                          {field.nodeName} - {getFieldLabel(field.nodeType)}
                        </Label>
                        <Input
                          id={`item-${und.nodeId}-${index}-${field.nodeId}`}
                          value={item[field.nodeId] || ''}
                          onChange={(e) => handleUniqueContentItemChange(und.nodeId, index, field.nodeId, e.target.value)}
                          placeholder={`Enter ${getFieldLabel(field.nodeType).toLowerCase()}...`}
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>
            AI Content Generation - {node.meta?.name || node.nodeType}
            {hasChildren && (
              <span className="ml-2 text-xs font-normal text-muted-foreground">
                ({isSimilarMode ? 'Similar Nodes' : 'Unique Nodes'})
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          {isSimilarMode || !hasChildren
            ? renderSimilarModeContent()
            : renderUniqueModeContent()
          }
        </ScrollArea>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AIContentModal;
