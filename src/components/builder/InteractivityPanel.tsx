import React from 'react';
import { Node, EventProps } from '@/types/builder';
import { Zap, MousePointer, Navigation, Send, Edit3 } from 'lucide-react';

interface InteractivityPanelProps {
  node: Node;
  onUpdateEvents: (events: EventProps) => void;
}

const actionTypes = [
  { value: 'none', label: 'None' },
  { value: 'navigate', label: 'Navigate to URL' },
  { value: 'scroll', label: 'Scroll to Section' },
  { value: 'toggle', label: 'Toggle Element' },
  { value: 'openModal', label: 'Open Modal' },
  { value: 'closeModal', label: 'Close Modal' },
  { value: 'submit', label: 'Submit Form' },
  { value: 'custom', label: 'Custom JavaScript' },
];

export const InteractivityPanel: React.FC<InteractivityPanelProps> = ({
  node,
  onUpdateEvents,
}) => {
  const events = node.events || {};

  const handleEventChange = (eventType: keyof EventProps, value: string) => {
    onUpdateEvents({
      ...events,
      [eventType]: value,
    });
  };

  const isInteractive = ['button', 'link', 'toggle', 'form'].includes(node.nodeType);

  if (!isInteractive) {
    return (
      <div className="p-4 text-center text-muted-foreground text-sm">
        <Zap size={20} className="mx-auto mb-2 opacity-50" />
        <p>Select an interactive element to add interactivity</p>
        <p className="text-xs mt-1">(button, link, toggle, form)</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* onClick */}
      <div className="property-group">
        <label className="property-label flex items-center gap-2">
          <MousePointer size={14} />
          On Click
        </label>
        <select
          className="property-input"
          value={events.onClick?.split(':')[0] || 'none'}
          onChange={(e) => {
            const action = e.target.value;
            if (action === 'none') {
              handleEventChange('onClick', '');
            } else {
              handleEventChange('onClick', `${action}:`);
            }
          }}
        >
          {actionTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
        
        {events.onClick && events.onClick !== 'none' && (
          <div className="mt-2">
            {events.onClick.startsWith('navigate:') && (
              <input
                className="property-input"
                placeholder="https://example.com or /page"
                value={events.onClick.replace('navigate:', '')}
                onChange={(e) => handleEventChange('onClick', `navigate:${e.target.value}`)}
              />
            )}
            {events.onClick.startsWith('scroll:') && (
              <input
                className="property-input"
                placeholder="Section ID (e.g., #features)"
                value={events.onClick.replace('scroll:', '')}
                onChange={(e) => handleEventChange('onClick', `scroll:${e.target.value}`)}
              />
            )}
            {events.onClick.startsWith('toggle:') && (
              <input
                className="property-input"
                placeholder="Element ID to toggle"
                value={events.onClick.replace('toggle:', '')}
                onChange={(e) => handleEventChange('onClick', `toggle:${e.target.value}`)}
              />
            )}
            {events.onClick.startsWith('openModal:') && (
              <input
                className="property-input"
                placeholder="Modal ID"
                value={events.onClick.replace('openModal:', '')}
                onChange={(e) => handleEventChange('onClick', `openModal:${e.target.value}`)}
              />
            )}
            {events.onClick.startsWith('custom:') && (
              <textarea
                className="property-input resize-none"
                rows={3}
                placeholder="JavaScript code..."
                value={events.onClick.replace('custom:', '')}
                onChange={(e) => handleEventChange('onClick', `custom:${e.target.value}`)}
              />
            )}
          </div>
        )}
      </div>

      {/* onHover */}
      <div className="property-group">
        <label className="property-label flex items-center gap-2">
          <Navigation size={14} />
          On Hover
        </label>
        <select
          className="property-input"
          value={events.onHover?.split(':')[0] || 'none'}
          onChange={(e) => {
            const action = e.target.value;
            if (action === 'none') {
              handleEventChange('onHover', '');
            } else {
              handleEventChange('onHover', `${action}:`);
            }
          }}
        >
          <option value="none">None</option>
          <option value="showTooltip">Show Tooltip</option>
          <option value="highlight">Highlight</option>
          <option value="scale">Scale Up</option>
          <option value="custom">Custom JavaScript</option>
        </select>
        
        {events.onHover && events.onHover.startsWith('showTooltip:') && (
          <input
            className="property-input mt-2"
            placeholder="Tooltip text"
            value={events.onHover.replace('showTooltip:', '')}
            onChange={(e) => handleEventChange('onHover', `showTooltip:${e.target.value}`)}
          />
        )}
      </div>

      {/* Form-specific events */}
      {node.nodeType === 'form' && (
        <div className="property-group">
          <label className="property-label flex items-center gap-2">
            <Send size={14} />
            On Submit
          </label>
          <select
            className="property-input"
            value={events.onSubmit?.split(':')[0] || 'none'}
            onChange={(e) => {
              const action = e.target.value;
              if (action === 'none') {
                handleEventChange('onSubmit', '');
              } else {
                handleEventChange('onSubmit', `${action}:`);
              }
            }}
          >
            <option value="none">None</option>
            <option value="api">Send to API</option>
            <option value="email">Send Email</option>
            <option value="redirect">Redirect</option>
            <option value="custom">Custom JavaScript</option>
          </select>
          
          {events.onSubmit && events.onSubmit.startsWith('api:') && (
            <input
              className="property-input mt-2"
              placeholder="API endpoint URL"
              value={events.onSubmit.replace('api:', '')}
              onChange={(e) => handleEventChange('onSubmit', `api:${e.target.value}`)}
            />
          )}
        </div>
      )}

      {/* onChange for form fields */}
      {['input', 'textarea', 'select', 'checkbox', 'radio', 'toggle'].includes(node.nodeType) && (
        <div className="property-group">
          <label className="property-label flex items-center gap-2">
            <Edit3 size={14} />
            On Change
          </label>
          <select
            className="property-input"
            value={events.onChange?.split(':')[0] || 'none'}
            onChange={(e) => {
              const action = e.target.value;
              if (action === 'none') {
                handleEventChange('onChange', '');
              } else {
                handleEventChange('onChange', `${action}:`);
              }
            }}
          >
            <option value="none">None</option>
            <option value="validate">Validate</option>
            <option value="updateState">Update State</option>
            <option value="custom">Custom JavaScript</option>
          </select>
        </div>
      )}
    </div>
  );
};

export default InteractivityPanel;
