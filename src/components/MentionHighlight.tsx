import React from 'react';

interface MentionHighlightProps {
  content: string;
  className?: string;
}

export function MentionHighlight({ content, className = '' }: MentionHighlightProps) {
  // Split content and highlight mentions
  const renderContentWithMentions = (text: string) => {
    const mentionRegex = /@([a-zA-Z0-9_]+)/g;
    const parts = text.split(mentionRegex);
    
    return parts.map((part, index) => {
      // If the index is odd, it's a username (captured group)
      if (index % 2 === 1) {
        return (
          <span 
            key={index} 
            className="text-primary font-medium bg-primary/10 px-1 rounded"
          >
            @{part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <span className={className}>
      {renderContentWithMentions(content)}
    </span>
  );
}