import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LayoutTemplate, Box, ArrowLeft, Layers, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCreateComponent } from '@/hooks/api/useComponents';
import { useToast } from '@/hooks/use-toast';

const ComponentCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [selectedType, setSelectedType] = useState<'layout' | 'component' | null>(null);

  const createComponentMutation = useCreateComponent({
    onSuccess: (response) => {
      if (response.success) {
        const component = response.data.component;
        toast({
          title: "Component Created",
          description: `"${component.name}" has been created successfully.`,
        });
        // Navigate to builder with the new component ID
        navigate(`/components/${component.id}/edit`);
      }
    },
    onError: (error) => {
      console.error("Error creating component:", error);
      toast({
        title: "Error",
        description: "Failed to create component. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCreate = () => {
    if (name.trim() && selectedType) {
      // Call API to create component
      createComponentMutation.mutate({
        name: name.trim(),
        type: selectedType,
        categoryId: "6981afa9c2911b2d25e5c8ef", // Default category
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-700/50 bg-slate-900/50 backdrop-blur">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link to="/website" className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Layers className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold text-white">WebBuilder</span>
            </Link>
            <span className="text-slate-600">/</span>
            <span className="text-slate-400">New Component</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          <button 
            onClick={() => navigate('/components')}
            className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Components
          </button>

          <h1 className="text-3xl font-bold text-white mb-2">Create New Component</h1>
          <p className="text-slate-400 mb-8">
            Choose what type of reusable element you want to create.
          </p>

          {/* Name input */}
          <div className="mb-8">
            <Label className="text-slate-300 mb-2 block">Component Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Hero Section, Product Card, Footer..."
              className="bg-slate-800/50 border-slate-700 text-white text-lg h-12"
              autoFocus
            />
          </div>

          {/* Type selection */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <button
              onClick={() => setSelectedType('layout')}
              className={`p-6 rounded-xl border-2 transition-all text-left ${
                selectedType === 'layout'
                  ? 'border-purple-500 bg-purple-500/10'
                  : 'border-slate-700 hover:border-slate-600 bg-slate-800/50'
              }`}
            >
              <div className={`h-14 w-14 rounded-xl flex items-center justify-center mb-4 ${
                selectedType === 'layout' ? 'bg-purple-500/20' : 'bg-slate-700/50'
              }`}>
                <LayoutTemplate className={`h-7 w-7 ${
                  selectedType === 'layout' ? 'text-purple-400' : 'text-slate-400'
                }`} />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Layout</h3>
              <p className="text-slate-400 text-sm">
                Structural elements like headers, footers, hero sections, and page layouts. 
                These typically span the full width and contain other components.
              </p>
            </button>

            <button
              onClick={() => setSelectedType('component')}
              className={`p-6 rounded-xl border-2 transition-all text-left ${
                selectedType === 'component'
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-slate-700 hover:border-slate-600 bg-slate-800/50'
              }`}
            >
              <div className={`h-14 w-14 rounded-xl flex items-center justify-center mb-4 ${
                selectedType === 'component' ? 'bg-blue-500/20' : 'bg-slate-700/50'
              }`}>
                <Box className={`h-7 w-7 ${
                  selectedType === 'component' ? 'text-blue-400' : 'text-slate-400'
                }`} />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Component</h3>
              <p className="text-slate-400 text-sm">
                Reusable UI elements like cards, buttons, forms, and widgets. 
                These are flexible in size and can be placed inside layouts.
              </p>
            </button>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-4">
            <Button
              variant="outline"
              onClick={() => navigate('/components')}
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
              disabled={createComponentMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={!name.trim() || !selectedType || createComponentMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {createComponentMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                `Create ${selectedType === 'layout' ? 'Layout' : selectedType === 'component' ? 'Component' : ''}`
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComponentCreatePage;
