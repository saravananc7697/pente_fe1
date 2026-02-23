import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Palette, Variable } from 'lucide-react';

// Design system color tokens that components can reference
export const DESIGN_SYSTEM_COLORS = [
  { label: 'Primary', value: 'hsl(var(--primary))', variable: '--primary' },
  { label: 'Primary Foreground', value: 'hsl(var(--primary-foreground))', variable: '--primary-foreground' },
  { label: 'Secondary', value: 'hsl(var(--secondary))', variable: '--secondary' },
  { label: 'Secondary Foreground', value: 'hsl(var(--secondary-foreground))', variable: '--secondary-foreground' },
  { label: 'Accent', value: 'hsl(var(--accent))', variable: '--accent' },
  { label: 'Accent Foreground', value: 'hsl(var(--accent-foreground))', variable: '--accent-foreground' },
  { label: 'Muted', value: 'hsl(var(--muted))', variable: '--muted' },
  { label: 'Muted Foreground', value: 'hsl(var(--muted-foreground))', variable: '--muted-foreground' },
  { label: 'Background', value: 'hsl(var(--background))', variable: '--background' },
  { label: 'Foreground', value: 'hsl(var(--foreground))', variable: '--foreground' },
  { label: 'Card', value: 'hsl(var(--card))', variable: '--card' },
  { label: 'Card Foreground', value: 'hsl(var(--card-foreground))', variable: '--card-foreground' },
  { label: 'Border', value: 'hsl(var(--border))', variable: '--border' },
  { label: 'Input', value: 'hsl(var(--input))', variable: '--input' },
  { label: 'Ring', value: 'hsl(var(--ring))', variable: '--ring' },
  { label: 'Destructive', value: 'hsl(var(--destructive))', variable: '--destructive' },
  { label: 'Destructive Foreground', value: 'hsl(var(--destructive-foreground))', variable: '--destructive-foreground' },
  { label: 'Success', value: 'hsl(var(--success))', variable: '--success' },
  { label: 'Success Foreground', value: 'hsl(var(--success-foreground))', variable: '--success-foreground' },
];

// Design system spacing tokens
export const DESIGN_SYSTEM_SPACING = [
  { label: 'XS', value: 'var(--spacing-xs)', variable: '--spacing-xs' },
  { label: 'SM', value: 'var(--spacing-sm)', variable: '--spacing-sm' },
  { label: 'MD', value: 'var(--spacing-md)', variable: '--spacing-md' },
  { label: 'LG', value: 'var(--spacing-lg)', variable: '--spacing-lg' },
  { label: 'XL', value: 'var(--spacing-xl)', variable: '--spacing-xl' },
  { label: '2XL', value: 'var(--spacing-2xl)', variable: '--spacing-2xl' },
];

// Design system typography tokens
export const DESIGN_SYSTEM_TYPOGRAPHY = [
  { label: 'Heading Font', value: 'var(--font-heading)', variable: '--font-heading', type: 'fontFamily' },
  { label: 'Body Font', value: 'var(--font-body)', variable: '--font-body', type: 'fontFamily' },
  { label: 'Base Font Size', value: 'var(--font-size-base)', variable: '--font-size-base', type: 'fontSize' },
  { label: 'Small Font Size', value: 'var(--font-size-sm)', variable: '--font-size-sm', type: 'fontSize' },
  { label: 'Large Font Size', value: 'var(--font-size-lg)', variable: '--font-size-lg', type: 'fontSize' },
  { label: 'XL Font Size', value: 'var(--font-size-xl)', variable: '--font-size-xl', type: 'fontSize' },
  { label: '2XL Font Size', value: 'var(--font-size-2xl)', variable: '--font-size-2xl', type: 'fontSize' },
];

interface DesignTokenPickerProps {
  value: string;
  onChange: (value: string) => void;
  tokenType: 'color' | 'spacing' | 'typography';
  typographyProperty?: 'fontFamily' | 'fontSize';
  className?: string;
}

export const DesignTokenPicker: React.FC<DesignTokenPickerProps> = ({
  value,
  onChange,
  tokenType,
  typographyProperty,
  className = '',
}) => {
  const [open, setOpen] = useState(false);

  const getTokens = () => {
    switch (tokenType) {
      case 'color':
        return DESIGN_SYSTEM_COLORS;
      case 'spacing':
        return DESIGN_SYSTEM_SPACING;
      case 'typography':
        return DESIGN_SYSTEM_TYPOGRAPHY.filter(
          (t) => !typographyProperty || t.type === typographyProperty
        );
      default:
        return [];
    }
  };

  const tokens = getTokens();
  const isTokenValue = value?.includes('var(--');
  const currentToken = tokens.find((t) => t.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={`h-8 px-2 gap-1 ${className}`}
          title="Use design system variable"
        >
          <Variable size={14} className={isTokenValue ? 'text-primary' : 'text-muted-foreground'} />
          {isTokenValue && currentToken && (
            <span className="text-xs truncate max-w-16">{currentToken.label}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-2" align="start">
        <div className="text-xs font-semibold text-muted-foreground mb-2 uppercase">
          Design System {tokenType === 'color' ? 'Colors' : tokenType === 'spacing' ? 'Spacing' : 'Typography'}
        </div>
        <div className="grid gap-1 max-h-64 overflow-auto">
          {tokens.map((token) => (
            <button
              key={token.variable}
              className={`flex items-center gap-2 px-2 py-1.5 rounded text-sm text-left hover:bg-accent transition-colors ${
                value === token.value ? 'bg-accent' : ''
              }`}
              onClick={() => {
                onChange(token.value);
                setOpen(false);
              }}
            >
              {tokenType === 'color' && (
                <div
                  className="w-4 h-4 rounded border border-border"
                  style={{ backgroundColor: token.value }}
                />
              )}
              <span className="flex-1">{token.label}</span>
              <span className="text-xs text-muted-foreground font-mono">
                {token.variable}
              </span>
            </button>
          ))}
        </div>
        {isTokenValue && (
          <button
            className="w-full mt-2 px-2 py-1.5 text-xs text-destructive hover:bg-destructive/10 rounded"
            onClick={() => {
              onChange('');
              setOpen(false);
            }}
          >
            Clear token (use custom value)
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default DesignTokenPicker;
