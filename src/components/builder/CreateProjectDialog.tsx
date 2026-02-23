import React, { useState, useEffect } from 'react';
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
import { Label } from '@/components/ui/label';
import { Template } from '@/types/builder';
import { Sparkles, Layout, Briefcase, BookOpen, ShoppingBag, FileText } from 'lucide-react';

interface CreateProjectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (projectName: string) => void;
  template: Template | null;
  isLoading: boolean;
}

const categoryIcons: Record<string, React.ReactNode> = {
  landing: <Layout className="h-6 w-6" />,
  portfolio: <Briefcase className="h-6 w-6" />,
  blog: <BookOpen className="h-6 w-6" />,
  ecommerce: <ShoppingBag className="h-6 w-6" />,
  blank: <Sparkles className="h-6 w-6" />,
};

const categoryColors: Record<string, string> = {
  landing: 'from-blue-500/20 to-blue-600/20 text-blue-400',
  portfolio: 'from-purple-500/20 to-purple-600/20 text-purple-400',
  blog: 'from-amber-500/20 to-amber-600/20 text-amber-400',
  ecommerce: 'from-green-500/20 to-green-600/20 text-green-400',
  blank: 'from-slate-500/20 to-slate-600/20 text-slate-400',
};

export const CreateProjectDialog: React.FC<CreateProjectDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  template,
  isLoading,
}) => {
  const [projectName, setProjectName] = useState('');

  const isBlankTemplate = template === null;
  const templateName = isBlankTemplate ? 'Blank Template' : template.name;
  const templateDescription = isBlankTemplate 
    ? 'Begin with a blank canvas and build your website from the ground up with complete creative freedom.'
    : template.description;
  const templateCategory = isBlankTemplate ? 'blank' : template.category;

  useEffect(() => {
    if (isOpen) {
      setProjectName(isBlankTemplate ? 'My Website' : `${template.name} Project`);
    }
  }, [isOpen, template, isBlankTemplate]);

  const handleConfirm = () => {
    if (projectName.trim()) {
      onConfirm(projectName.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && projectName.trim() && !isLoading) {
      handleConfirm();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isLoading && onClose()}>
      <DialogContent className="sm:max-w-md bg-slate-900 border-slate-700">
        <DialogHeader>
          <DialogTitle className="text-white">Create New Project</DialogTitle>
          <DialogDescription className="text-slate-400">
            Enter a name for your project and confirm to continue.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Template Info */}
          <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-800/50 border border-slate-700/50">
            <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${categoryColors[templateCategory]} flex items-center justify-center flex-shrink-0`}>
              {categoryIcons[templateCategory] || categoryIcons.blank}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-white mb-1">{templateName}</h4>
              <p className="text-sm text-slate-400 line-clamp-2">{templateDescription}</p>
            </div>
          </div>

          {/* Project Name Input */}
          <div className="space-y-2">
            <Label htmlFor="projectName" className="text-slate-300">
              Project Name
            </Label>
            <Input
              id="projectName"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter project name..."
              className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-blue-500"
              disabled={isLoading}
              autoFocus
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!projectName.trim() || isLoading}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isLoading ? 'Creating...' : 'Create Project'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateProjectDialog;
