import type { ReactNode } from 'react';

const INLINE_MARKUP = /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)|\*\*([^*]+)\*\*/g;
const SAME_SITE = /^https?:\/\/(www\.)?outsourcedemployment\.com(\/|$)/i;

/**
 * Render the small inline Markdown subset used by editorial article bodies
 * (inline links and semantic bold) without turning it into raw HTML.
 */
export function EditorialProse({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;
  let match: RegExpExecArray | null;

  INLINE_MARKUP.lastIndex = 0;
  while ((match = INLINE_MARKUP.exec(text)) !== null) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));
    if (match[1] && match[2]) {
      const href = match[2];
      const external = /^https?:\/\//.test(href) && !SAME_SITE.test(href);
      nodes.push(
        <a
          key={`link-${key++}`}
          href={href}
          {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
        >
          {match[1]}
        </a>,
      );
    } else if (match[3]) {
      nodes.push(<strong key={`strong-${key++}`}>{match[3]}</strong>);
    }
    lastIndex = INLINE_MARKUP.lastIndex;
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return <>{nodes}</>;
}
