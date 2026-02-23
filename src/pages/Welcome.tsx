import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Globe, Layers, Zap, ArrowRight } from 'lucide-react';

const Welcome = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="container mx-auto px-6 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Layers className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">WebBuilder</span>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-6 pt-20 pb-32">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm mb-8">
            <Zap className="h-4 w-4" />
            <span>Build stunning websites in minutes</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Create Websites
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500"> Without Code</span>
          </h1>
          
          <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
            The intuitive drag-and-drop website builder that empowers you to design, build, and publish professional websites effortlessly.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/website">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg gap-2">
                Start Building
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link to="/website/projects">
              <Button size="lg" variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-800 px-8 py-6 text-lg">
                View Projects
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mt-32">
          <div className="p-8 rounded-2xl bg-slate-800/50 border border-slate-700/50 backdrop-blur">
            <div className="h-12 w-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-6">
              <Layers className="h-6 w-6 text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-3">Drag & Drop Editor</h3>
            <p className="text-slate-400 leading-relaxed">
              Intuitive visual editor with powerful components. Build complex layouts without writing code.
            </p>
          </div>
          
          <div className="p-8 rounded-2xl bg-slate-800/50 border border-slate-700/50 backdrop-blur">
            <div className="h-12 w-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-6">
              <Globe className="h-6 w-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-3">Instant Publishing</h3>
            <p className="text-slate-400 leading-relaxed">
              Publish your website with one click. Get a live URL instantly and share with the world.
            </p>
          </div>
          
          <div className="p-8 rounded-2xl bg-slate-800/50 border border-slate-700/50 backdrop-blur">
            <div className="h-12 w-12 rounded-xl bg-green-500/20 flex items-center justify-center mb-6">
              <Zap className="h-6 w-6 text-green-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-3">Pre-built Templates</h3>
            <p className="text-slate-400 leading-relaxed">
              Start with beautiful templates designed by professionals. Customize everything to match your brand.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800">
        <div className="container mx-auto px-6 py-8">
          <p className="text-center text-slate-500 text-sm">
            © 2024 WebBuilder. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Welcome;
