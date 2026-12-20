import { highlightParts } from '../utils/highlight';

interface HighlightedTextProps {
  text: string;
  query: string;
}

export function HighlightedText({ text, query }: HighlightedTextProps) {
  return (
    <>
      {highlightParts(text, query).map((part, index) =>
        part.match ? (
          <mark key={index} className="bg-primary-subtle text-body p-0 rounded-1">
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </>
  );
}
