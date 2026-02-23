import { Node, PageStructure, ContentDocument, Website, Template, DesignSystem } from './builder';

// ================================
// SAMPLE DESIGN SYSTEM
// ================================
export const sampleDesignSystem: DesignSystem = {
  id: 'ds-001',
  name: 'Modern Clean',
  colors: {
    primary: '#2563eb',
    secondary: '#64748b',
    accent: '#0ea5e9',
    background: '#ffffff',
    surface: '#f8fafc',
    text: '#1e293b',
    textMuted: '#64748b',
    border: '#e2e8f0',
    success: '#22c55e',
    warning: '#f59e0b',
    error: '#ef4444',
  },
  fonts: {
    heading: 'Inter, system-ui, sans-serif',
    body: 'Inter, system-ui, sans-serif',
    mono: 'JetBrains Mono, monospace',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    '2xl': '48px',
    '3xl': '64px',
  },
  borderRadius: {
    none: '0',
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    full: '9999px',
  },
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
  },
  breakpoints: {
    tablet: 768,
    mobile: 375,
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// ================================
// SAMPLE PAGE STRUCTURE JSON
// ================================
export const samplePageStructure: PageStructure = {
  id: 'page-001',
  websiteId: 'site-001',
  name: 'Home',
  slug: 'home',
  seo: {
    title: 'Welcome to Our Website',
    description: 'Discover amazing products and services',
    keywords: ['business', 'services', 'products'],
  },
  rootNode: {
    id: 'root',
    nodeType: 'container',
    layout: {
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
    },
    style: {
      backgroundColor: '#ffffff',
    },
    children: [
      // Hero Section
      {
        id: 'hero-section',
        nodeType: 'section',
        meta: { name: 'Hero' },
        layout: {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px 24px',
          minHeight: '500px',
        },
        style: {
          backgroundColor: '#1e293b',
          color: '#ffffff',
        },
        responsive: {
          tablet: { padding: '60px 20px', minHeight: '400px' },
          mobile: { padding: '40px 16px', minHeight: '350px' },
        },
        children: [
          {
            id: 'hero-heading',
            nodeType: 'heading',
            content: {
              text: 'Build Something Amazing',
              level: 1,
            },
            layout: { maxWidth: '800px', margin: '0 auto 16px' },
            style: {
              fontSize: '48px',
              fontWeight: '700',
              textAlign: 'center',
              lineHeight: '1.2',
            },
            responsive: {
              tablet: { fontSize: '36px' },
              mobile: { fontSize: '28px' },
            },
          },
          {
            id: 'hero-subheading',
            nodeType: 'text',
            content: {
              text: 'Create stunning websites with our powerful visual builder. No coding required.',
            },
            layout: { maxWidth: '600px', margin: '0 auto 32px' },
            style: {
              fontSize: '18px',
              textAlign: 'center',
              opacity: 0.9,
              lineHeight: '1.6',
            },
            responsive: {
              mobile: { fontSize: '16px' },
            },
          },
          {
            id: 'hero-cta-container',
            nodeType: 'stack',
            layout: {
              display: 'flex',
              flexDirection: 'row',
              gap: '16px',
              justifyContent: 'center',
            },
            responsive: {
              mobile: { flexDirection: 'column', gap: '12px' },
            },
            children: [
              {
                id: 'hero-cta-primary',
                nodeType: 'button',
                content: {
                  text: 'Get Started',
                  href: '#signup',
                },
                layout: { padding: '14px 32px' },
                style: {
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  borderRadius: '8px',
                  fontWeight: '600',
                  fontSize: '16px',
                  cursor: 'pointer',
                  border: 'none',
                },
              },
              {
                id: 'hero-cta-secondary',
                nodeType: 'button',
                content: {
                  text: 'Learn More',
                  href: '#features',
                },
                layout: { padding: '14px 32px' },
                style: {
                  backgroundColor: 'transparent',
                  color: '#ffffff',
                  borderRadius: '8px',
                  fontWeight: '600',
                  fontSize: '16px',
                  cursor: 'pointer',
                  border: '2px solid rgba(255,255,255,0.3)',
                },
              },
            ],
          },
        ],
      },
      // Features Section
      {
        id: 'features-section',
        nodeType: 'section',
        meta: { name: 'Features' },
        layout: {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '80px 24px',
        },
        style: {
          backgroundColor: '#f8fafc',
        },
        responsive: {
          tablet: { padding: '60px 20px' },
          mobile: { padding: '40px 16px' },
        },
        children: [
          {
            id: 'features-heading',
            nodeType: 'heading',
            content: {
              text: 'Powerful Features',
              level: 2,
            },
            layout: { margin: '0 0 48px' },
            style: {
              fontSize: '36px',
              fontWeight: '700',
              color: '#1e293b',
              textAlign: 'center',
            },
            responsive: {
              mobile: { fontSize: '28px', margin: '0 0 32px' },
            },
          },
          {
            id: 'features-grid',
            nodeType: 'grid',
            layout: {
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '32px',
              maxWidth: '1200px',
              width: '100%',
            },
            responsive: {
              tablet: { gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' },
              mobile: { gridTemplateColumns: '1fr', gap: '20px' },
            },
            children: [
              {
                id: 'feature-1',
                nodeType: 'container',
                layout: { padding: '32px' },
                style: {
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                },
                children: [
                  {
                    id: 'feature-1-title',
                    nodeType: 'heading',
                    content: { text: 'Visual Editor', level: 3 },
                    layout: { margin: '0 0 12px' },
                    style: { fontSize: '20px', fontWeight: '600', color: '#1e293b' },
                  },
                  {
                    id: 'feature-1-desc',
                    nodeType: 'text',
                    content: { text: 'Drag and drop interface makes building websites intuitive and fast.' },
                    style: { fontSize: '15px', color: '#64748b', lineHeight: '1.6' },
                  },
                ],
              },
              {
                id: 'feature-2',
                nodeType: 'container',
                layout: { padding: '32px' },
                style: {
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                },
                children: [
                  {
                    id: 'feature-2-title',
                    nodeType: 'heading',
                    content: { text: 'Responsive Design', level: 3 },
                    layout: { margin: '0 0 12px' },
                    style: { fontSize: '20px', fontWeight: '600', color: '#1e293b' },
                  },
                  {
                    id: 'feature-2-desc',
                    nodeType: 'text',
                    content: { text: 'Your websites look great on any device with built-in responsive controls.' },
                    style: { fontSize: '15px', color: '#64748b', lineHeight: '1.6' },
                  },
                ],
              },
              {
                id: 'feature-3',
                nodeType: 'container',
                layout: { padding: '32px' },
                style: {
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                },
                children: [
                  {
                    id: 'feature-3-title',
                    nodeType: 'heading',
                    content: { text: 'One-Click Publish', level: 3 },
                    layout: { margin: '0 0 12px' },
                    style: { fontSize: '20px', fontWeight: '600', color: '#1e293b' },
                  },
                  {
                    id: 'feature-3-desc',
                    nodeType: 'text',
                    content: { text: 'Deploy your website instantly with our global CDN infrastructure.' },
                    style: { fontSize: '15px', color: '#64748b', lineHeight: '1.6' },
                  },
                ],
              },
            ],
          },
        ],
      },
      // Footer
      {
        id: 'footer-section',
        nodeType: 'section',
        meta: { name: 'Footer' },
        layout: {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '40px 24px',
        },
        style: {
          backgroundColor: '#1e293b',
          color: '#94a3b8',
        },
        children: [
          {
            id: 'footer-text',
            nodeType: 'text',
            content: { text: '© 2024 Your Company. All rights reserved.' },
            style: { fontSize: '14px', textAlign: 'center' },
          },
        ],
      },
    ],
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// ================================
// SAMPLE CONTENT DOCUMENT JSON
// ================================
export const sampleContentDocument: ContentDocument = {
  id: 'content-001',
  pageId: 'page-001',
  bindings: {
    'hero-heading': {
      nodeId: 'hero-heading',
      field: 'content.text',
      value: 'Build Something Amazing',
    },
    'hero-subheading': {
      nodeId: 'hero-subheading',
      field: 'content.text',
      value: 'Create stunning websites with our powerful visual builder. No coding required.',
    },
    'features-heading': {
      nodeId: 'features-heading',
      field: 'content.text',
      value: 'Powerful Features',
    },
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// ================================
// SAMPLE WEBSITE
// ================================
export const sampleWebsite: Website = {
  id: 'site-001',
  name: 'My Awesome Website',
  description: 'A beautiful website built with our visual builder',
  status: 'draft',
  defaultPageId: 'page-001',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// ================================
// SAMPLE TEMPLATE JSON
// ================================
export const sampleTemplate: Template = {
  id: 'template-001',
  name: 'Landing Page Starter',
  description: 'A clean, modern landing page template with hero, features, and footer sections.',
  category: 'landing',
  thumbnail: '/templates/landing-starter.png',
  tags: ['landing', 'business', 'modern', 'clean'],
  pageStructure: {
    name: 'Home',
    slug: 'home',
    rootNode: samplePageStructure.rootNode,
    seo: {
      title: 'Welcome',
      description: 'A beautiful landing page',
    },
  },
  defaultContent: {
    bindings: sampleContentDocument.bindings,
  },
  createdAt: new Date().toISOString(),
};

// ================================
// HELPER: Generate unique ID
// ================================
export const generateId = (): string => {
  return `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// ================================
// HELPER: Create empty node by type
// ================================
export const createEmptyNode = (nodeType: Node['nodeType']): Node => {
  const id = generateId();
  
  const baseNode: Node = {
    id,
    nodeType,
    layout: {},
    style: {},
    content: {},
    meta: { name: nodeType.charAt(0).toUpperCase() + nodeType.slice(1) },
  };

  switch (nodeType) {
    // ========== STRUCTURAL NODES ==========
    case 'section':
      return {
        ...baseNode,
        layout: { display: 'flex', flexDirection: 'column', padding: '40px 24px' },
        children: [],
      };
    case 'container':
      return {
        ...baseNode,
        layout: { display: 'flex', flexDirection: 'column' },
        children: [],
      };
    case 'stack':
      return {
        ...baseNode,
        layout: { display: 'flex', flexDirection: 'row', gap: '16px' },
        children: [],
      };
    case 'grid':
      return {
        ...baseNode,
        layout: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' },
        children: [],
      };
    case 'divider':
      return {
        ...baseNode,
        layout: { height: '1px', margin: '24px 0' },
        style: { backgroundColor: '#e2e8f0' },
      };
    case 'spacer':
      return {
        ...baseNode,
        layout: { height: '48px' },
      };

    // ========== CONTENT NODES ==========
    case 'heading':
      return {
        ...baseNode,
        content: { text: 'Heading', level: 2 },
        style: { fontSize: '24px', fontWeight: '600' },
      };
    case 'text':
      return {
        ...baseNode,
        content: { text: 'Enter your text here' },
        style: { fontSize: '16px', lineHeight: '1.6' },
      };
    case 'richText':
      return {
        ...baseNode,
        meta: { name: 'Rich Text' },
        content: { html: '<p>Enter your <strong>rich text</strong> content here</p>' },
        style: { fontSize: '16px', lineHeight: '1.6' },
      };
    case 'list':
      return {
        ...baseNode,
        content: { text: 'List item 1\nList item 2\nList item 3', type: 'unordered' },
        style: { fontSize: '16px', lineHeight: '1.8' },
      };

    // ========== MEDIA NODES ==========
    case 'image':
      return {
        ...baseNode,
        content: { src: 'https://via.placeholder.com/400x300', alt: 'Image' },
        style: { maxWidth: '100%', borderRadius: '8px' },
      };
    case 'video':
      return {
        ...baseNode,
        content: { src: 'https://www.w3schools.com/html/mov_bbb.mp4', alt: 'Video' },
        layout: { width: '100%' },
        style: { borderRadius: '8px' },
      };
    case 'audio':
      return {
        ...baseNode,
        content: { src: '' },
        layout: { width: '100%' },
      };
    case 'icon':
      return {
        ...baseNode,
        content: { text: '⭐' },
        style: { fontSize: '24px' },
      };

    // ========== INTERACTIVE NODES ==========
    case 'button':
      return {
        ...baseNode,
        content: { text: 'Button', href: '#' },
        layout: { padding: '12px 24px' },
        style: { 
          backgroundColor: '#2563eb', 
          color: '#ffffff', 
          borderRadius: '8px',
          fontWeight: '500',
          cursor: 'pointer',
        },
      };
    case 'link':
      return {
        ...baseNode,
        content: { text: 'Click here', href: '#' },
        style: { 
          color: '#2563eb', 
          textDecoration: 'underline',
          cursor: 'pointer',
        },
      };
    case 'toggle':
      return {
        ...baseNode,
        content: { value: 'false', label: 'Toggle option' },
        layout: { display: 'flex', alignItems: 'center', gap: '8px' },
      };

    // ========== FORM NODES ==========
    case 'form':
      return {
        ...baseNode,
        layout: { display: 'flex', flexDirection: 'column', gap: '16px' },
        children: [],
      };
    case 'input':
      return {
        ...baseNode,
        content: { placeholder: 'Enter text...', type: 'text', label: 'Label' },
        layout: { padding: '12px 16px' },
        style: { 
          border: '1px solid #e2e8f0', 
          borderRadius: '8px',
          fontSize: '16px',
        },
      };
    case 'textarea':
      return {
        ...baseNode,
        meta: { name: 'Text Area' },
        content: { placeholder: 'Enter your message...', label: 'Message' },
        layout: { padding: '12px 16px', minHeight: '120px' },
        style: { 
          border: '1px solid #e2e8f0', 
          borderRadius: '8px',
          fontSize: '16px',
        },
      };
    case 'select':
      return {
        ...baseNode,
        content: { 
          placeholder: 'Select an option', 
          label: 'Select',
          text: 'Option 1\nOption 2\nOption 3'
        },
        layout: { padding: '12px 16px' },
        style: { 
          border: '1px solid #e2e8f0', 
          borderRadius: '8px',
          fontSize: '16px',
        },
      };
    case 'checkbox':
      return {
        ...baseNode,
        content: { label: 'Checkbox label', value: 'false' },
        layout: { display: 'flex', alignItems: 'center', gap: '8px' },
      };
    case 'radio':
      return {
        ...baseNode,
        content: { label: 'Radio option', value: 'false' },
        layout: { display: 'flex', alignItems: 'center', gap: '8px' },
      };

    // ========== UTILITY / ADVANCED NODES ==========
    case 'portal':
      return {
        ...baseNode,
        content: { html: '' },
        children: [],
      };
    case 'repeater':
      return {
        ...baseNode,
        content: { dataSource: '[]' },
        layout: { display: 'flex', flexDirection: 'column', gap: '16px' },
        children: [],
      };
    case 'conditional':
      return {
        ...baseNode,
        visibility: { condition: 'true' },
        children: [],
      };
    case 'animation':
      return {
        ...baseNode,
        content: { type: 'fade-in' },
        style: { transition: 'all 0.3s ease' },
        children: [],
      };

    // ========== EXTRAS NODES ==========
    case 'navbar':
      return {
        ...baseNode,
        meta: { name: 'Navbar' },
        layout: { 
          display: 'flex', 
          flexDirection: 'row', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          padding: '16px 24px',
        },
        style: { 
          backgroundColor: '#1e293b', 
          color: '#ffffff',
        },
        children: [],
      };
    case 'accordion':
      return {
        ...baseNode,
        meta: { name: 'Accordion' },
        content: { 
          text: 'Accordion Item 1\nAccordion Item 2\nAccordion Item 3',
        },
        layout: { 
          display: 'flex', 
          flexDirection: 'column',
          gap: '8px',
        },
        style: { 
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
        },
        children: [],
      };
    case 'carousel':
      return {
        ...baseNode,
        meta: { name: 'Image Carousel' },
        content: { 
          text: 'https://via.placeholder.com/800x400?text=Slide+1\nhttps://via.placeholder.com/800x400?text=Slide+2\nhttps://via.placeholder.com/800x400?text=Slide+3',
        },
        layout: { 
          width: '100%',
          overflow: 'hidden',
        },
        style: { 
          borderRadius: '8px',
        },
        children: [],
      };
    case 'hamburgerMenu':
      return {
        ...baseNode,
        meta: { name: 'Hamburger Menu' },
        content: { 
          hamburgerIcon: 'menu',
          hamburgerAnimation: 'rotate',
          sidebarPosition: 'left',
          sidebarWidth: '280px',
          sidebarAnimation: 'slide',
          overlayOpacity: 0.5,
        },
        layout: { 
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '40px',
          height: '40px',
        },
        style: { 
          cursor: 'pointer',
          borderRadius: '8px',
        },
        children: [],
      };

    default:
      return baseNode;
  }
};
