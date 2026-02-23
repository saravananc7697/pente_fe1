import { useEffect, useRef, useState, useCallback } from 'react';
import { EnabledPlugins, PluginSettings } from '@/context/AnimationContext';

declare global {
  interface Window {
    gsap: any;
    ScrollTrigger: any;
    AOS: any;
    Motion: any;
    motion: any;
  }
}

interface LibraryStatus {
  gsap: boolean;
  aos: boolean;
  motion: boolean;
}

interface UseAnimationLibrariesOptions {
  enabledPlugins: EnabledPlugins;
  pluginSettings?: PluginSettings;
  onLibraryLoaded?: (library: 'gsap' | 'aos' | 'motion') => void;
}

export function useAnimationLibraries({
  enabledPlugins,
  pluginSettings,
  onLibraryLoaded,
}: UseAnimationLibrariesOptions) {
  const loadedLibrariesRef = useRef<Set<string>>(new Set());
  const scriptsRef = useRef<HTMLScriptElement[]>([]);
  const stylesRef = useRef<HTMLLinkElement[]>([]);
  
  // Use React state for reactive library status tracking
  const [libraryStatus, setLibraryStatus] = useState<LibraryStatus>({
    gsap: false,
    aos: false,
    motion: false,
  });

  const loadScript = useCallback((src: string, id: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (document.getElementById(id)) {
        resolve();
        return;
      }
      
      const script = document.createElement('script');
      script.id = id;
      script.src = src;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(script);
      scriptsRef.current.push(script);
    });
  }, []);

  const loadStyle = useCallback((href: string, id: string): Promise<void> => {
    return new Promise((resolve) => {
      if (document.getElementById(id)) {
        resolve();
        return;
      }
      
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = href;
      link.onload = () => resolve();
      document.head.appendChild(link);
      stylesRef.current.push(link);
    });
  }, []);

  useEffect(() => {
    const initializeLibraries = async () => {
      // Load GSAP
      if (enabledPlugins.gsap && !loadedLibrariesRef.current.has('gsap')) {
        try {
          await loadScript(
            'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
            'gsap-core'
          );
          
          if (pluginSettings?.gsap?.enableScrollTrigger !== false) {
            await loadScript(
              'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
              'gsap-scrolltrigger'
            );
            
            // Register ScrollTrigger
            if (window.gsap && window.ScrollTrigger) {
              window.gsap.registerPlugin(window.ScrollTrigger);
            }
          }
          
          if (pluginSettings?.gsap?.enableTextSplit !== false) {
            await loadScript(
              'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/TextPlugin.min.js',
              'gsap-textplugin'
            );
          }
          
          loadedLibrariesRef.current.add('gsap');
          setLibraryStatus(prev => ({ ...prev, gsap: true }));
          onLibraryLoaded?.('gsap');
          console.log('GSAP loaded successfully');
        } catch (error) {
          console.error('Failed to load GSAP:', error);
        }
      }

      // Load AOS
      if (enabledPlugins.aos && !loadedLibrariesRef.current.has('aos')) {
        try {
          await loadStyle(
            'https://unpkg.com/aos@2.3.1/dist/aos.css',
            'aos-styles'
          );
          await loadScript(
            'https://unpkg.com/aos@2.3.1/dist/aos.js',
            'aos-script'
          );
          
          // Initialize AOS with a slight delay to ensure DOM is ready
          if (window.AOS) {
            // Small delay to ensure CSS is fully loaded
            await new Promise(resolve => setTimeout(resolve, 50));
            
            window.AOS.init({
              once: pluginSettings?.aos?.once ?? true,
              mirror: pluginSettings?.aos?.mirror ?? false,
              offset: pluginSettings?.aos?.offset ?? 120,
              duration: 800,
              easing: 'ease-out-cubic',
              disable: false,
            });
            
            console.log('AOS initialized with settings:', {
              once: pluginSettings?.aos?.once ?? true,
              mirror: pluginSettings?.aos?.mirror ?? false,
              offset: pluginSettings?.aos?.offset ?? 120,
            });
          }
          
          loadedLibrariesRef.current.add('aos');
          setLibraryStatus(prev => ({ ...prev, aos: true }));
          onLibraryLoaded?.('aos');
          console.log('AOS loaded successfully');
        } catch (error) {
          console.error('Failed to load AOS:', error);
        }
      }

      // Load Motion.dev (Motion One)
      if (enabledPlugins.motion && !loadedLibrariesRef.current.has('motion')) {
        try {
          // Use Motion One DOM package for vanilla JS usage
          await loadScript(
            'https://cdn.jsdelivr.net/npm/@motionone/dom@10.16.4/dist/motion.min.js',
            'motion-script'
          );
          
          loadedLibrariesRef.current.add('motion');
          setLibraryStatus(prev => ({ ...prev, motion: true }));
          onLibraryLoaded?.('motion');
          console.log('Motion.dev loaded successfully', window.Motion || window.motion);
        } catch (error) {
          console.error('Failed to load Motion.dev:', error);
        }
      }
    };

    initializeLibraries();
  }, [enabledPlugins, pluginSettings, onLibraryLoaded, loadScript, loadStyle]);

  // Refresh AOS when content changes
  useEffect(() => {
    if (enabledPlugins.aos && libraryStatus.aos && window.AOS) {
      // Delay refresh to ensure DOM updates are complete
      const timeoutId = setTimeout(() => {
        window.AOS.refresh();
        console.log('AOS refreshed');
      }, 100);
      
      return () => clearTimeout(timeoutId);
    }
  }, [enabledPlugins.aos, libraryStatus.aos]);

  return {
    isGSAPLoaded: libraryStatus.gsap,
    isAOSLoaded: libraryStatus.aos,
    isMotionLoaded: libraryStatus.motion,
    libraryStatus,
  };
}

export default useAnimationLibraries;
