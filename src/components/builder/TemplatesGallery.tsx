import React from 'react';
import { Template } from '@/types/builder';
import { allTemplates } from '@/types/templates';
import { X, Layout, FileText, DollarSign, User } from 'lucide-react';

interface TemplatesGalleryProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: Template) => void;
}

const categoryIcons: Record<string, React.ReactNode> = {
  landing: <Layout size={20} />,
  portfolio: <User size={20} />,
  blog: <FileText size={20} />,
  pricing: <DollarSign size={20} />,
};

const categoryColors: Record<string, string> = {
  landing: 'bg-blue-500',
  portfolio: 'bg-purple-500',
  blog: 'bg-amber-500',
  pricing: 'bg-emerald-500',
};

export const TemplatesGallery: React.FC<TemplatesGalleryProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-foreground/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-4xl max-h-[85vh] bg-card rounded-xl shadow-popup overflow-hidden animate-scale-in m-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Templates Gallery</h2>
            <p className="text-sm text-muted-foreground mt-1">Choose a template to get started quickly</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-accent rounded-lg transition-colors"
          >
            <X size={20} className="text-muted-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-auto max-h-[calc(85vh-80px)] custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {allTemplates.map((template) => (
              <button
                key={template.id}
                onClick={() => onSelectTemplate(template)}
                className="group text-left bg-background border border-border rounded-xl overflow-hidden hover:border-primary hover:shadow-lg transition-all duration-200"
              >
                {/* Thumbnail */}
                <div className="relative h-48 bg-muted overflow-hidden">
                  {/* Placeholder preview */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className={`w-16 h-16 ${categoryColors[template.category] || 'bg-primary'} rounded-xl flex items-center justify-center text-white`}>
                      {categoryIcons[template.category] || <Layout size={24} />}
                    </div>
                  </div>
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium text-sm">
                      Use Template
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      {template.category}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">
                    {template.name}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {template.description}
                  </p>
                  {template.tags && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {template.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 bg-accent text-accent-foreground text-xs rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Blank template option */}
          <div className="mt-6 pt-6 border-t border-border">
            <button
              onClick={onClose}
              className="w-full py-4 border-2 border-dashed border-border rounded-xl hover:border-primary hover:bg-accent/50 transition-colors text-muted-foreground hover:text-foreground"
            >
              <span className="text-sm font-medium">Start from Scratch</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplatesGallery;
