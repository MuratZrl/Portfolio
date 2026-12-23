// src/components/layout/Page.tsx
import React from "react";
import { cn } from "@/lib/utils";

type PageProps = {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

/**
 * Page: Sayfa içi dikey ritmi merkezileştirir.
 * - İlk section tepesini sıfırlar
 * - Section’lar arası aynı aralığı verir
 */
export function Page({
  title,
  description,
  actions,
  className,
  children,
}: PageProps): React.JSX.Element {
  return (
    <div className={cn(
      // Doğrudan çocuk olan section’ların aralığını yönetiyoruz
      "w-full [&>section]:mt-10 [&>section]:md:mt-12 [&>section:first-child]:mt-0",
      className
    )}>
      {(title || description || actions) ? (
        <header className="mb-6 md:mb-8">
          {title ? (
            /* --text-display-md, with no font-bold or tracking-tight beside
               it. The base layer already gives every h1 the display face at
               weight 800 and a letter-spacing of 0.002em, and font-bold
               would pull that back down to 700. */
            <h1 className="text-[length:var(--text-display-md)] leading-[1.15] text-[var(--text)]">
              {title}
            </h1>
          ) : null}
          {description ? (
            <p className="mt-2 text-muted-foreground">{description}</p>
          ) : null}
          {actions ? <div className="mt-4">{actions}</div> : null}
        </header>
      ) : null}

      {children}
    </div>
  );
}
