import type { ReactNode } from "react";
import { NodeTrace } from "@/components/icons";

export function SectionHeading({
  kicker,
  title,
  intro,
  action,
  light = false,
}: {
  kicker: string;
  title: ReactNode;
  intro?: string;
  action?: ReactNode;
  light?: boolean;
}) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
      <div className="max-w-2xl">
        <p className={`kicker ${light ? "text-[#e88563]" : ""}`}>
          <NodeTrace />
          {kicker}
        </p>
        <h2 className={`display-sm mt-3 ${light ? "text-paper" : ""}`}>{title}</h2>
        {intro && (
          <p className={`mt-4 max-w-xl text-sm leading-relaxed ${light ? "text-paper/70" : "text-muted"}`}>
            {intro}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
