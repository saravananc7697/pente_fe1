import { Node, Template } from './builder';

// ================================
// TEMPLATE: Landing Page
// ================================
export const landingPageTemplate: Template = {
  id: 'template-landing',
  name: 'Landing Page',
  description: 'Modern landing page with hero, features, and CTA sections',
  category: 'landing',
  thumbnail: '/templates/landing.png',
  tags: ['landing', 'business', 'modern'],
  pageStructure: {
    name: 'Home',
    slug: 'home',
    rootNode: {
      id: 'root',
      nodeType: 'container',
      layout: { display: 'flex', flexDirection: 'column', minHeight: '100vh' },
      style: { backgroundColor: '#ffffff' },
      children: [
        {
          id: 'hero',
          nodeType: 'section',
          meta: { name: 'Hero' },
          layout: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '100px 24px', minHeight: '600px' },
          style: { backgroundColor: '#0f172a', color: '#ffffff' },
          responsive: { mobile: { padding: '60px 16px', minHeight: '450px' } },
          children: [
            { id: 'hero-badge', nodeType: 'text', content: { text: '✨ New Feature Available' }, layout: { padding: '8px 16px', margin: '0 0 24px' }, style: { backgroundColor: 'rgba(59, 130, 246, 0.2)', borderRadius: '20px', fontSize: '14px', color: '#60a5fa' } },
            { id: 'hero-h1', nodeType: 'heading', content: { text: 'Build Faster, Ship Sooner', level: 1 }, layout: { maxWidth: '800px', margin: '0 0 20px' }, style: { fontSize: '56px', fontWeight: '700', textAlign: 'center', lineHeight: '1.1' }, responsive: { tablet: { fontSize: '44px' }, mobile: { fontSize: '32px' } } },
            { id: 'hero-sub', nodeType: 'text', content: { text: 'The modern platform for building and deploying web applications. Zero configuration, infinite possibilities.' }, layout: { maxWidth: '600px', margin: '0 0 40px' }, style: { fontSize: '20px', textAlign: 'center', color: '#94a3b8', lineHeight: '1.6' }, responsive: { mobile: { fontSize: '16px' } } },
            { id: 'hero-btns', nodeType: 'stack', layout: { display: 'flex', gap: '16px', justifyContent: 'center' }, responsive: { mobile: { flexDirection: 'column', gap: '12px' } }, children: [
              { id: 'hero-cta1', nodeType: 'button', content: { text: 'Start Free Trial' }, layout: { padding: '16px 32px' }, style: { backgroundColor: '#3b82f6', color: '#ffffff', borderRadius: '8px', fontWeight: '600', fontSize: '16px', cursor: 'pointer', border: 'none' } },
              { id: 'hero-cta2', nodeType: 'button', content: { text: 'View Demo' }, layout: { padding: '16px 32px' }, style: { backgroundColor: 'transparent', color: '#ffffff', borderRadius: '8px', fontWeight: '600', fontSize: '16px', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.2)' } }
            ]}
          ]
        },
        {
          id: 'features',
          nodeType: 'section',
          meta: { name: 'Features' },
          layout: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '100px 24px' },
          style: { backgroundColor: '#f8fafc' },
          responsive: { mobile: { padding: '60px 16px' } },
          children: [
            { id: 'feat-h2', nodeType: 'heading', content: { text: 'Everything You Need', level: 2 }, layout: { margin: '0 0 16px' }, style: { fontSize: '40px', fontWeight: '700', color: '#0f172a', textAlign: 'center' }, responsive: { mobile: { fontSize: '28px' } } },
            { id: 'feat-sub', nodeType: 'text', content: { text: 'Powerful features to help you build amazing products' }, layout: { margin: '0 0 60px' }, style: { fontSize: '18px', color: '#64748b', textAlign: 'center' } },
            { id: 'feat-grid', nodeType: 'grid', layout: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '32px', maxWidth: '1200px', width: '100%' }, responsive: { tablet: { gridTemplateColumns: 'repeat(2, 1fr)' }, mobile: { gridTemplateColumns: '1fr' } }, children: [
              { id: 'feat-1', nodeType: 'container', layout: { padding: '32px' }, style: { backgroundColor: '#ffffff', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }, children: [
                { id: 'feat-1-icon', nodeType: 'text', content: { text: '⚡' }, style: { fontSize: '32px' }, layout: { margin: '0 0 16px' } },
                { id: 'feat-1-title', nodeType: 'heading', content: { text: 'Lightning Fast', level: 3 }, style: { fontSize: '20px', fontWeight: '600', color: '#0f172a' }, layout: { margin: '0 0 12px' } },
                { id: 'feat-1-desc', nodeType: 'text', content: { text: 'Optimized for speed with automatic code splitting and lazy loading.' }, style: { fontSize: '15px', color: '#64748b', lineHeight: '1.6' } }
              ]},
              { id: 'feat-2', nodeType: 'container', layout: { padding: '32px' }, style: { backgroundColor: '#ffffff', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }, children: [
                { id: 'feat-2-icon', nodeType: 'text', content: { text: '🔒' }, style: { fontSize: '32px' }, layout: { margin: '0 0 16px' } },
                { id: 'feat-2-title', nodeType: 'heading', content: { text: 'Secure by Default', level: 3 }, style: { fontSize: '20px', fontWeight: '600', color: '#0f172a' }, layout: { margin: '0 0 12px' } },
                { id: 'feat-2-desc', nodeType: 'text', content: { text: 'Enterprise-grade security with automatic SSL and DDoS protection.' }, style: { fontSize: '15px', color: '#64748b', lineHeight: '1.6' } }
              ]},
              { id: 'feat-3', nodeType: 'container', layout: { padding: '32px' }, style: { backgroundColor: '#ffffff', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }, children: [
                { id: 'feat-3-icon', nodeType: 'text', content: { text: '🌍' }, style: { fontSize: '32px' }, layout: { margin: '0 0 16px' } },
                { id: 'feat-3-title', nodeType: 'heading', content: { text: 'Global CDN', level: 3 }, style: { fontSize: '20px', fontWeight: '600', color: '#0f172a' }, layout: { margin: '0 0 12px' } },
                { id: 'feat-3-desc', nodeType: 'text', content: { text: 'Content delivered from edge locations worldwide for minimal latency.' }, style: { fontSize: '15px', color: '#64748b', lineHeight: '1.6' } }
              ]}
            ]}
          ]
        },
        {
          id: 'cta',
          nodeType: 'section',
          meta: { name: 'CTA' },
          layout: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '80px 24px' },
          style: { backgroundColor: '#3b82f6' },
          children: [
            { id: 'cta-h2', nodeType: 'heading', content: { text: 'Ready to Get Started?', level: 2 }, layout: { margin: '0 0 16px' }, style: { fontSize: '36px', fontWeight: '700', color: '#ffffff', textAlign: 'center' } },
            { id: 'cta-text', nodeType: 'text', content: { text: 'Join thousands of developers shipping faster.' }, layout: { margin: '0 0 32px' }, style: { fontSize: '18px', color: 'rgba(255,255,255,0.9)', textAlign: 'center' } },
            { id: 'cta-btn', nodeType: 'button', content: { text: 'Start Building Today' }, layout: { padding: '16px 40px' }, style: { backgroundColor: '#ffffff', color: '#3b82f6', borderRadius: '8px', fontWeight: '600', fontSize: '16px', cursor: 'pointer', border: 'none' } }
          ]
        },
        {
          id: 'footer',
          nodeType: 'section',
          meta: { name: 'Footer' },
          layout: { display: 'flex', justifyContent: 'center', padding: '32px 24px' },
          style: { backgroundColor: '#0f172a', color: '#94a3b8' },
          children: [
            { id: 'footer-text', nodeType: 'text', content: { text: '© 2024 Company. All rights reserved.' }, style: { fontSize: '14px' } }
          ]
        }
      ]
    },
    seo: { title: 'Modern SaaS Platform', description: 'Build and deploy web apps faster' }
  },
  createdAt: new Date().toISOString()
};

// ================================
// TEMPLATE: Portfolio
// ================================
export const portfolioTemplate: Template = {
  id: 'template-portfolio',
  name: 'Portfolio',
  description: 'Clean portfolio layout for showcasing work and projects',
  category: 'portfolio',
  thumbnail: '/templates/portfolio.png',
  tags: ['portfolio', 'creative', 'minimal'],
  pageStructure: {
    name: 'Portfolio',
    slug: 'portfolio',
    rootNode: {
      id: 'root',
      nodeType: 'container',
      layout: { display: 'flex', flexDirection: 'column', minHeight: '100vh' },
      style: { backgroundColor: '#fafafa' },
      children: [
        {
          id: 'header',
          nodeType: 'section',
          meta: { name: 'Header' },
          layout: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 48px' },
          style: { backgroundColor: '#ffffff', borderBottom: '1px solid #e5e5e5' },
          responsive: { mobile: { padding: '16px 20px' } },
          children: [
            { id: 'logo', nodeType: 'heading', content: { text: 'John Doe', level: 1 }, style: { fontSize: '24px', fontWeight: '700', color: '#171717' } },
            { id: 'nav', nodeType: 'stack', layout: { display: 'flex', gap: '32px' }, responsive: { mobile: { display: 'none' } }, children: [
              { id: 'nav-1', nodeType: 'text', content: { text: 'Work' }, style: { fontSize: '15px', color: '#525252', cursor: 'pointer' } },
              { id: 'nav-2', nodeType: 'text', content: { text: 'About' }, style: { fontSize: '15px', color: '#525252', cursor: 'pointer' } },
              { id: 'nav-3', nodeType: 'text', content: { text: 'Contact' }, style: { fontSize: '15px', color: '#525252', cursor: 'pointer' } }
            ]}
          ]
        },
        {
          id: 'hero',
          nodeType: 'section',
          meta: { name: 'Hero' },
          layout: { display: 'flex', flexDirection: 'column', padding: '120px 48px 80px' },
          style: { backgroundColor: '#ffffff' },
          responsive: { mobile: { padding: '60px 20px 40px' } },
          children: [
            { id: 'hero-title', nodeType: 'heading', content: { text: 'Digital Designer\n& Creative Developer', level: 1 }, layout: { maxWidth: '700px' }, style: { fontSize: '64px', fontWeight: '700', color: '#171717', lineHeight: '1.1' }, responsive: { tablet: { fontSize: '48px' }, mobile: { fontSize: '36px' } } },
            { id: 'hero-bio', nodeType: 'text', content: { text: 'Creating thoughtful digital experiences that connect brands with their audience.' }, layout: { maxWidth: '500px', margin: '32px 0 0' }, style: { fontSize: '18px', color: '#737373', lineHeight: '1.7' } }
          ]
        },
        {
          id: 'work',
          nodeType: 'section',
          meta: { name: 'Work' },
          layout: { display: 'flex', flexDirection: 'column', padding: '60px 48px 100px' },
          style: { backgroundColor: '#ffffff' },
          responsive: { mobile: { padding: '40px 20px 60px' } },
          children: [
            { id: 'work-grid', nodeType: 'grid', layout: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '32px' }, responsive: { mobile: { gridTemplateColumns: '1fr', gap: '24px' } }, children: [
              { id: 'proj-1', nodeType: 'container', layout: { padding: '0' }, style: { backgroundColor: '#f5f5f5', borderRadius: '12px', overflow: 'hidden' }, children: [
                { id: 'proj-1-img', nodeType: 'container', layout: { height: '280px' }, style: { backgroundColor: '#e5e5e5' } },
                { id: 'proj-1-info', nodeType: 'container', layout: { padding: '24px' }, children: [
                  { id: 'proj-1-title', nodeType: 'heading', content: { text: 'Brand Identity', level: 3 }, style: { fontSize: '20px', fontWeight: '600', color: '#171717' }, layout: { margin: '0 0 8px' } },
                  { id: 'proj-1-cat', nodeType: 'text', content: { text: 'Branding • 2024' }, style: { fontSize: '14px', color: '#a3a3a3' } }
                ]}
              ]},
              { id: 'proj-2', nodeType: 'container', layout: { padding: '0' }, style: { backgroundColor: '#f5f5f5', borderRadius: '12px', overflow: 'hidden' }, children: [
                { id: 'proj-2-img', nodeType: 'container', layout: { height: '280px' }, style: { backgroundColor: '#d4d4d4' } },
                { id: 'proj-2-info', nodeType: 'container', layout: { padding: '24px' }, children: [
                  { id: 'proj-2-title', nodeType: 'heading', content: { text: 'Mobile App', level: 3 }, style: { fontSize: '20px', fontWeight: '600', color: '#171717' }, layout: { margin: '0 0 8px' } },
                  { id: 'proj-2-cat', nodeType: 'text', content: { text: 'UI/UX Design • 2024' }, style: { fontSize: '14px', color: '#a3a3a3' } }
                ]}
              ]}
            ]}
          ]
        }
      ]
    },
    seo: { title: 'John Doe - Portfolio', description: 'Digital Designer & Creative Developer' }
  },
  createdAt: new Date().toISOString()
};

// ================================
// TEMPLATE: Blog
// ================================
export const blogTemplate: Template = {
  id: 'template-blog',
  name: 'Blog',
  description: 'Clean blog layout with featured posts and article cards',
  category: 'blog',
  thumbnail: '/templates/blog.png',
  tags: ['blog', 'content', 'editorial'],
  pageStructure: {
    name: 'Blog',
    slug: 'blog',
    rootNode: {
      id: 'root',
      nodeType: 'container',
      layout: { display: 'flex', flexDirection: 'column', minHeight: '100vh' },
      style: { backgroundColor: '#ffffff' },
      children: [
        {
          id: 'header',
          nodeType: 'section',
          meta: { name: 'Header' },
          layout: { display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '24px' },
          style: { borderBottom: '1px solid #f3f4f6' },
          children: [
            { id: 'logo', nodeType: 'heading', content: { text: 'The Journal', level: 1 }, style: { fontSize: '28px', fontWeight: '700', color: '#111827', fontFamily: 'Georgia, serif' } }
          ]
        },
        {
          id: 'featured',
          nodeType: 'section',
          meta: { name: 'Featured' },
          layout: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '80px 24px' },
          children: [
            { id: 'feat-label', nodeType: 'text', content: { text: 'FEATURED POST' }, style: { fontSize: '12px', fontWeight: '600', color: '#6b7280', letterSpacing: '0.1em' }, layout: { margin: '0 0 24px' } },
            { id: 'feat-title', nodeType: 'heading', content: { text: 'The Future of Design Systems in 2024', level: 2 }, layout: { maxWidth: '700px', margin: '0 0 20px' }, style: { fontSize: '42px', fontWeight: '700', color: '#111827', textAlign: 'center', lineHeight: '1.2', fontFamily: 'Georgia, serif' }, responsive: { mobile: { fontSize: '28px' } } },
            { id: 'feat-excerpt', nodeType: 'text', content: { text: 'Exploring how design systems are evolving to meet the demands of modern product development and cross-functional collaboration.' }, layout: { maxWidth: '600px', margin: '0 0 32px' }, style: { fontSize: '18px', color: '#6b7280', textAlign: 'center', lineHeight: '1.7' } },
            { id: 'feat-meta', nodeType: 'text', content: { text: 'Jan 15, 2024 • 8 min read' }, style: { fontSize: '14px', color: '#9ca3af' } }
          ]
        },
        {
          id: 'posts',
          nodeType: 'section',
          meta: { name: 'Posts' },
          layout: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 24px 100px' },
          children: [
            { id: 'posts-grid', nodeType: 'grid', layout: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '40px', maxWidth: '1100px', width: '100%' }, responsive: { tablet: { gridTemplateColumns: 'repeat(2, 1fr)' }, mobile: { gridTemplateColumns: '1fr' } }, children: [
              { id: 'post-1', nodeType: 'container', children: [
                { id: 'post-1-img', nodeType: 'container', layout: { height: '200px', margin: '0 0 20px' }, style: { backgroundColor: '#f3f4f6', borderRadius: '8px' } },
                { id: 'post-1-cat', nodeType: 'text', content: { text: 'DESIGN' }, style: { fontSize: '11px', fontWeight: '600', color: '#3b82f6', letterSpacing: '0.05em' }, layout: { margin: '0 0 12px' } },
                { id: 'post-1-title', nodeType: 'heading', content: { text: 'Creating Accessible Color Palettes', level: 3 }, style: { fontSize: '20px', fontWeight: '600', color: '#111827', lineHeight: '1.4' }, layout: { margin: '0 0 12px' } },
                { id: 'post-1-meta', nodeType: 'text', content: { text: 'Jan 12, 2024' }, style: { fontSize: '13px', color: '#9ca3af' } }
              ]},
              { id: 'post-2', nodeType: 'container', children: [
                { id: 'post-2-img', nodeType: 'container', layout: { height: '200px', margin: '0 0 20px' }, style: { backgroundColor: '#fef3c7', borderRadius: '8px' } },
                { id: 'post-2-cat', nodeType: 'text', content: { text: 'DEVELOPMENT' }, style: { fontSize: '11px', fontWeight: '600', color: '#f59e0b', letterSpacing: '0.05em' }, layout: { margin: '0 0 12px' } },
                { id: 'post-2-title', nodeType: 'heading', content: { text: 'Modern CSS Techniques You Should Know', level: 3 }, style: { fontSize: '20px', fontWeight: '600', color: '#111827', lineHeight: '1.4' }, layout: { margin: '0 0 12px' } },
                { id: 'post-2-meta', nodeType: 'text', content: { text: 'Jan 10, 2024' }, style: { fontSize: '13px', color: '#9ca3af' } }
              ]},
              { id: 'post-3', nodeType: 'container', children: [
                { id: 'post-3-img', nodeType: 'container', layout: { height: '200px', margin: '0 0 20px' }, style: { backgroundColor: '#dbeafe', borderRadius: '8px' } },
                { id: 'post-3-cat', nodeType: 'text', content: { text: 'PRODUCT' }, style: { fontSize: '11px', fontWeight: '600', color: '#8b5cf6', letterSpacing: '0.05em' }, layout: { margin: '0 0 12px' } },
                { id: 'post-3-title', nodeType: 'heading', content: { text: 'Building Products Users Actually Want', level: 3 }, style: { fontSize: '20px', fontWeight: '600', color: '#111827', lineHeight: '1.4' }, layout: { margin: '0 0 12px' } },
                { id: 'post-3-meta', nodeType: 'text', content: { text: 'Jan 8, 2024' }, style: { fontSize: '13px', color: '#9ca3af' } }
              ]}
            ]}
          ]
        }
      ]
    },
    seo: { title: 'The Journal - Blog', description: 'Insights on design, development, and product' }
  },
  createdAt: new Date().toISOString()
};

// ================================
// TEMPLATE: Pricing
// ================================
export const pricingTemplate: Template = {
  id: 'template-pricing',
  name: 'Pricing',
  description: 'Pricing page with tier comparison and FAQ section',
  category: 'pricing',
  thumbnail: '/templates/pricing.png',
  tags: ['pricing', 'saas', 'business'],
  pageStructure: {
    name: 'Pricing',
    slug: 'pricing',
    rootNode: {
      id: 'root',
      nodeType: 'container',
      layout: { display: 'flex', flexDirection: 'column', minHeight: '100vh' },
      style: { backgroundColor: '#ffffff' },
      children: [
        {
          id: 'hero',
          nodeType: 'section',
          meta: { name: 'Pricing Header' },
          layout: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '80px 24px 60px' },
          children: [
            { id: 'hero-h1', nodeType: 'heading', content: { text: 'Simple, Transparent Pricing', level: 1 }, layout: { margin: '0 0 16px' }, style: { fontSize: '48px', fontWeight: '700', color: '#111827', textAlign: 'center' }, responsive: { mobile: { fontSize: '32px' } } },
            { id: 'hero-sub', nodeType: 'text', content: { text: 'Choose the plan that works best for your team' }, style: { fontSize: '20px', color: '#6b7280', textAlign: 'center' } }
          ]
        },
        {
          id: 'plans',
          nodeType: 'section',
          meta: { name: 'Plans' },
          layout: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 24px 100px' },
          children: [
            { id: 'plans-grid', nodeType: 'grid', layout: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', maxWidth: '1000px', width: '100%' }, responsive: { tablet: { gridTemplateColumns: '1fr' }, mobile: { gridTemplateColumns: '1fr' } }, children: [
              { id: 'plan-1', nodeType: 'container', layout: { padding: '40px 32px' }, style: { border: '1px solid #e5e7eb', borderRadius: '16px' }, children: [
                { id: 'plan-1-name', nodeType: 'text', content: { text: 'Starter' }, style: { fontSize: '16px', fontWeight: '600', color: '#6b7280' }, layout: { margin: '0 0 8px' } },
                { id: 'plan-1-price', nodeType: 'heading', content: { text: '$9', level: 2 }, style: { fontSize: '48px', fontWeight: '700', color: '#111827' } },
                { id: 'plan-1-period', nodeType: 'text', content: { text: 'per month' }, style: { fontSize: '14px', color: '#9ca3af' }, layout: { margin: '0 0 32px' } },
                { id: 'plan-1-btn', nodeType: 'button', content: { text: 'Get Started' }, layout: { padding: '12px 24px', width: '100%', margin: '0 0 32px' }, style: { backgroundColor: '#f3f4f6', color: '#374151', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', border: 'none', textAlign: 'center' } },
                { id: 'plan-1-f1', nodeType: 'text', content: { text: '✓ 5 projects' }, style: { fontSize: '15px', color: '#4b5563' }, layout: { margin: '0 0 12px' } },
                { id: 'plan-1-f2', nodeType: 'text', content: { text: '✓ 10GB storage' }, style: { fontSize: '15px', color: '#4b5563' }, layout: { margin: '0 0 12px' } },
                { id: 'plan-1-f3', nodeType: 'text', content: { text: '✓ Email support' }, style: { fontSize: '15px', color: '#4b5563' } }
              ]},
              { id: 'plan-2', nodeType: 'container', layout: { padding: '40px 32px' }, style: { backgroundColor: '#111827', borderRadius: '16px' }, children: [
                { id: 'plan-2-badge', nodeType: 'text', content: { text: 'POPULAR' }, style: { fontSize: '11px', fontWeight: '600', color: '#fbbf24', letterSpacing: '0.05em' }, layout: { margin: '0 0 16px' } },
                { id: 'plan-2-name', nodeType: 'text', content: { text: 'Professional' }, style: { fontSize: '16px', fontWeight: '600', color: '#9ca3af' }, layout: { margin: '0 0 8px' } },
                { id: 'plan-2-price', nodeType: 'heading', content: { text: '$29', level: 2 }, style: { fontSize: '48px', fontWeight: '700', color: '#ffffff' } },
                { id: 'plan-2-period', nodeType: 'text', content: { text: 'per month' }, style: { fontSize: '14px', color: '#6b7280' }, layout: { margin: '0 0 32px' } },
                { id: 'plan-2-btn', nodeType: 'button', content: { text: 'Get Started' }, layout: { padding: '12px 24px', width: '100%', margin: '0 0 32px' }, style: { backgroundColor: '#3b82f6', color: '#ffffff', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', border: 'none', textAlign: 'center' } },
                { id: 'plan-2-f1', nodeType: 'text', content: { text: '✓ Unlimited projects' }, style: { fontSize: '15px', color: '#d1d5db' }, layout: { margin: '0 0 12px' } },
                { id: 'plan-2-f2', nodeType: 'text', content: { text: '✓ 100GB storage' }, style: { fontSize: '15px', color: '#d1d5db' }, layout: { margin: '0 0 12px' } },
                { id: 'plan-2-f3', nodeType: 'text', content: { text: '✓ Priority support' }, style: { fontSize: '15px', color: '#d1d5db' }, layout: { margin: '0 0 12px' } },
                { id: 'plan-2-f4', nodeType: 'text', content: { text: '✓ Advanced analytics' }, style: { fontSize: '15px', color: '#d1d5db' } }
              ]},
              { id: 'plan-3', nodeType: 'container', layout: { padding: '40px 32px' }, style: { border: '1px solid #e5e7eb', borderRadius: '16px' }, children: [
                { id: 'plan-3-name', nodeType: 'text', content: { text: 'Enterprise' }, style: { fontSize: '16px', fontWeight: '600', color: '#6b7280' }, layout: { margin: '0 0 8px' } },
                { id: 'plan-3-price', nodeType: 'heading', content: { text: '$99', level: 2 }, style: { fontSize: '48px', fontWeight: '700', color: '#111827' } },
                { id: 'plan-3-period', nodeType: 'text', content: { text: 'per month' }, style: { fontSize: '14px', color: '#9ca3af' }, layout: { margin: '0 0 32px' } },
                { id: 'plan-3-btn', nodeType: 'button', content: { text: 'Contact Sales' }, layout: { padding: '12px 24px', width: '100%', margin: '0 0 32px' }, style: { backgroundColor: '#f3f4f6', color: '#374151', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', border: 'none', textAlign: 'center' } },
                { id: 'plan-3-f1', nodeType: 'text', content: { text: '✓ Everything in Pro' }, style: { fontSize: '15px', color: '#4b5563' }, layout: { margin: '0 0 12px' } },
                { id: 'plan-3-f2', nodeType: 'text', content: { text: '✓ Unlimited storage' }, style: { fontSize: '15px', color: '#4b5563' }, layout: { margin: '0 0 12px' } },
                { id: 'plan-3-f3', nodeType: 'text', content: { text: '✓ Dedicated support' }, style: { fontSize: '15px', color: '#4b5563' }, layout: { margin: '0 0 12px' } },
                { id: 'plan-3-f4', nodeType: 'text', content: { text: '✓ Custom integrations' }, style: { fontSize: '15px', color: '#4b5563' } }
              ]}
            ]}
          ]
        }
      ]
    },
    seo: { title: 'Pricing - Choose Your Plan', description: 'Simple, transparent pricing for teams of all sizes' }
  },
  createdAt: new Date().toISOString()
};

// Export all templates
export const allTemplates: Template[] = [
  landingPageTemplate,
  portfolioTemplate,
  blogTemplate,
  pricingTemplate
];
