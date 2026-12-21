import React from 'react';

export interface UiCitation {
  label: string;
  source: string;
  type: string;
}

export function MrPalapaMessageContent({
  text,
  isUser,
}: {
  text: string;
  isUser: boolean;
}) {
  const blocks = text.split(/\n{2,}/).filter((b) => b.trim().length > 0);

  return (
    <div className="space-y-2.5">
      {blocks.map((block, idx) => {
        const lines = block.split('\n').map((l) => l.trimEnd());
        const isBulletList = lines.every(
          (l) => l.trim().startsWith('- ') || l.trim().startsWith('* ') || /^\d+\.\s/.test(l.trim()),
        );

        if (isBulletList) {
          return (
            <ul key={idx} className="space-y-1.5 pl-4 list-disc">
              {lines.map((line, li) => (
                <li key={li} className="leading-[1.6]">
                  {line.trim().replace(/^([-*]|\d+\.)\s+/, '').replace(/\*\*/g, '')}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={idx} className="whitespace-pre-line leading-[1.65]">
            {block.replace(/\*\*/g, '')}
          </p>
        );
      })}
      {!isUser && blocks.length === 0 && (
        <p className="leading-[1.65]">{text}</p>
      )}
    </div>
  );
}
