import type { ReactNode } from "react";

export function ArticleContent({ content }: { content: string }) {
  const blocks = content.trim().split(/\n{2,}/);

  return (
    <div className="article-body">
      {blocks.map((block, index) => {
        const key = `block-${index}`;
        const lines = block.split("\n");

        if (block.startsWith("## ")) {
          return <h2 key={key}>{block.slice(3)}</h2>;
        }

        if (lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={key}>
              {lines.map((line, itemIndex) => (
                <li key={`${key}-${itemIndex}`}>{line.slice(2)}</li>
              ))}
            </ul>
          );
        }

        return <p key={key}>{block}</p>;
      })}
    </div>
  );
}

export function ProseNote({ children }: { children: ReactNode }) {
  return <div className="border-l-2 border-copper pl-4 text-sm text-muted">{children}</div>;
}
