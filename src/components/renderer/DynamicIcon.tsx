import React, { lazy, Suspense } from 'react';
import { LucideProps } from 'lucide-react';
import dynamicIconImports from 'lucide-react/dynamicIconImports';

export interface DynamicIconProps extends Omit<LucideProps, 'ref'> {
  /** Icon name in kebab-case (e.g., 'arrow-right', 'home', 'settings') */
  name: string;
  /** Fallback content while loading or if icon not found */
  fallback?: React.ReactNode;
}

/**
 * Dynamically loads and renders a Lucide icon by name.
 * Uses React.lazy and Suspense for code-splitting.
 * 
 * @example
 * <DynamicIcon name="home" size={24} color="currentColor" />
 * <DynamicIcon name="arrow-right" className="text-primary" />
 */
export const DynamicIcon: React.FC<DynamicIconProps> = ({ 
  name, 
  fallback = <span style={{ width: 24, height: 24, display: 'inline-block' }} />,
  ...props 
}) => {
  // Normalize the icon name to kebab-case
  const normalizedName = name
    .toLowerCase()
    .replace(/([a-z])([A-Z])/g, '$1-$2') // camelCase to kebab-case
    .replace(/[\s_]+/g, '-'); // spaces/underscores to hyphens

  // Check if the icon exists in the dynamic imports
  const iconKey = normalizedName as keyof typeof dynamicIconImports;
  
  if (!(iconKey in dynamicIconImports)) {
    // Icon not found - render fallback or placeholder
    console.warn(`Icon "${name}" not found in lucide-react. Available format: kebab-case (e.g., "arrow-right")`);
    return <>{fallback}</>;
  }

  // Lazily load the icon component
  const LucideIcon = lazy(dynamicIconImports[iconKey]);

  return (
    <Suspense fallback={fallback}>
      <LucideIcon {...props} />
    </Suspense>
  );
};

export default DynamicIcon;
