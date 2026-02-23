import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';

interface ColorPickerProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}

// Color conversion utilities
const hexToRgb = (hex: string): { r: number; g: number; b: number } | null => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
};

const rgbToHex = (r: number, g: number, b: number): string => {
  return '#' + [r, g, b].map((x) => {
    const hex = Math.max(0, Math.min(255, Math.round(x))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
};

const hslToRgb = (h: number, s: number, l: number): { r: number; g: number; b: number } => {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
  };
  return {
    r: Math.round(f(0) * 255),
    g: Math.round(f(8) * 255),
    b: Math.round(f(4) * 255),
  };
};

const rgbToHsl = (r: number, g: number, b: number): { h: number; s: number; l: number } => {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
};

const parseColor = (color: string): { format: 'hex' | 'rgb' | 'rgba' | 'hsl'; r: number; g: number; b: number; a: number } | null => {
  // Try hex
  const hexMatch = color.match(/^#?([a-f\d]{6}|[a-f\d]{3})$/i);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }
    const rgb = hexToRgb('#' + hex);
    if (rgb) return { format: 'hex', ...rgb, a: 1 };
  }

  // Try rgba
  const rgbaMatch = color.match(/rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)/i);
  if (rgbaMatch) {
    return {
      format: rgbaMatch[4] ? 'rgba' : 'rgb',
      r: parseInt(rgbaMatch[1]),
      g: parseInt(rgbaMatch[2]),
      b: parseInt(rgbaMatch[3]),
      a: rgbaMatch[4] ? parseFloat(rgbaMatch[4]) : 1,
    };
  }

  // Try hsl
  const hslMatch = color.match(/hsl\s*\(\s*(\d+)\s*,?\s*(\d+)%?\s*,?\s*(\d+)%?\s*\)/i);
  if (hslMatch) {
    const { r, g, b } = hslToRgb(parseInt(hslMatch[1]), parseInt(hslMatch[2]), parseInt(hslMatch[3]));
    return { format: 'hsl', r, g, b, a: 1 };
  }

  // Try plain hsl values (e.g., "220 14% 10%")
  const plainHslMatch = color.match(/^(\d+)\s+(\d+)%?\s+(\d+)%?$/);
  if (plainHslMatch) {
    const { r, g, b } = hslToRgb(parseInt(plainHslMatch[1]), parseInt(plainHslMatch[2]), parseInt(plainHslMatch[3]));
    return { format: 'hsl', r, g, b, a: 1 };
  }

  return null;
};

export const ColorPicker: React.FC<ColorPickerProps> = ({ value, onChange, label }) => {
  const [format, setFormat] = useState<'hex' | 'rgb' | 'hsl'>('hsl');
  const [hexValue, setHexValue] = useState('#000000');
  const [rgbValue, setRgbValue] = useState({ r: 0, g: 0, b: 0, a: 1 });
  const [hslValue, setHslValue] = useState({ h: 0, s: 0, l: 0 });
  const [isOpen, setIsOpen] = useState(false);

  // Parse incoming value and update all formats
  useEffect(() => {
    const parsed = parseColor(value);
    if (parsed) {
      setRgbValue({ r: parsed.r, g: parsed.g, b: parsed.b, a: parsed.a });
      setHexValue(rgbToHex(parsed.r, parsed.g, parsed.b));
      setHslValue(rgbToHsl(parsed.r, parsed.g, parsed.b));
    }
  }, [value]);

  const updateFromHex = (hex: string) => {
    setHexValue(hex);
    const rgb = hexToRgb(hex);
    if (rgb) {
      setRgbValue({ ...rgb, a: rgbValue.a });
      setHslValue(rgbToHsl(rgb.r, rgb.g, rgb.b));
    }
  };

  const updateFromRgb = (r: number, g: number, b: number, a: number) => {
    setRgbValue({ r, g, b, a });
    setHexValue(rgbToHex(r, g, b));
    setHslValue(rgbToHsl(r, g, b));
  };

  const updateFromHsl = (h: number, s: number, l: number) => {
    setHslValue({ h, s, l });
    const rgb = hslToRgb(h, s, l);
    setRgbValue({ ...rgb, a: rgbValue.a });
    setHexValue(rgbToHex(rgb.r, rgb.g, rgb.b));
  };

  const handleApply = () => {
    // Always output raw HSL format for Tailwind compatibility
    // Tailwind uses hsl(var(--primary)) which expects "H S% L%" format
    const output = `${hslValue.h} ${hslValue.s}% ${hslValue.l}%`;
    onChange(output);
    setIsOpen(false);
  };

  const previewColor = `rgb(${rgbValue.r}, ${rgbValue.g}, ${rgbValue.b})`;

  return (
    <div className="space-y-1">
      {label && <Label className="text-[10px] text-muted-foreground">{label}</Label>}
      <div className="flex items-center gap-2">
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <button
              className="w-7 h-7 rounded border border-border flex-shrink-0 cursor-pointer hover:ring-2 hover:ring-ring transition-all"
              style={{ backgroundColor: previewColor }}
            />
          </PopoverTrigger>
          <PopoverContent className="w-64 p-3" align="start">
            <div className="space-y-3">
              {/* Native color picker */}
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={hexValue}
                  onChange={(e) => updateFromHex(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer border-0 p-0"
                />
                <div
                  className="flex-1 h-10 rounded border border-border"
                  style={{ backgroundColor: previewColor }}
                />
              </div>

              {/* Format tabs */}
              <Tabs value={format} onValueChange={(v) => setFormat(v as 'hex' | 'rgb' | 'hsl')}>
                <TabsList className="w-full grid grid-cols-3 h-8">
                  <TabsTrigger value="hex" className="text-xs">HEX</TabsTrigger>
                  <TabsTrigger value="rgb" className="text-xs">RGB(A)</TabsTrigger>
                  <TabsTrigger value="hsl" className="text-xs">HSL</TabsTrigger>
                </TabsList>

                <TabsContent value="hex" className="mt-2">
                  <Input
                    type="text"
                    value={hexValue}
                    onChange={(e) => updateFromHex(e.target.value)}
                    placeholder="#000000"
                    className="h-8 text-xs font-mono"
                  />
                </TabsContent>

                <TabsContent value="rgb" className="mt-2 space-y-2">
                  <div className="grid grid-cols-4 gap-1">
                    <div>
                      <Label className="text-[10px]">R</Label>
                      <Input
                        type="number"
                        min="0"
                        max="255"
                        value={rgbValue.r}
                        onChange={(e) => updateFromRgb(parseInt(e.target.value) || 0, rgbValue.g, rgbValue.b, rgbValue.a)}
                        className="h-7 text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-[10px]">G</Label>
                      <Input
                        type="number"
                        min="0"
                        max="255"
                        value={rgbValue.g}
                        onChange={(e) => updateFromRgb(rgbValue.r, parseInt(e.target.value) || 0, rgbValue.b, rgbValue.a)}
                        className="h-7 text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-[10px]">B</Label>
                      <Input
                        type="number"
                        min="0"
                        max="255"
                        value={rgbValue.b}
                        onChange={(e) => updateFromRgb(rgbValue.r, rgbValue.g, parseInt(e.target.value) || 0, rgbValue.a)}
                        className="h-7 text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-[10px]">A</Label>
                      <Input
                        type="number"
                        min="0"
                        max="1"
                        step="0.1"
                        value={rgbValue.a}
                        onChange={(e) => updateFromRgb(rgbValue.r, rgbValue.g, rgbValue.b, parseFloat(e.target.value) || 1)}
                        className="h-7 text-xs"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="hsl" className="mt-2 space-y-2">
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <Label className="text-[10px]">H</Label>
                      <Input
                        type="number"
                        min="0"
                        max="360"
                        value={hslValue.h}
                        onChange={(e) => updateFromHsl(parseInt(e.target.value) || 0, hslValue.s, hslValue.l)}
                        className="h-7 text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-[10px]">S%</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={hslValue.s}
                        onChange={(e) => updateFromHsl(hslValue.h, parseInt(e.target.value) || 0, hslValue.l)}
                        className="h-7 text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-[10px]">L%</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={hslValue.l}
                        onChange={(e) => updateFromHsl(hslValue.h, hslValue.s, parseInt(e.target.value) || 0)}
                        className="h-7 text-xs"
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <Button onClick={handleApply} size="sm" className="w-full h-8 text-xs">
                Apply Color
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        <Input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Color value"
          className="h-7 text-xs font-mono flex-1"
        />
      </div>
    </div>
  );
};

export default ColorPicker;
