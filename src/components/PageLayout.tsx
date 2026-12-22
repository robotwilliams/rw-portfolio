import type { ReactNode } from "react";
import PixelIcon, { type IconName } from "./PixelIcon";
import { vintageButtonClass } from "./VintageButton";

interface PageLayoutProps {
  title: string;
  description: string;
  icon: IconName;
  children: ReactNode;
}

// The header and body that every window page shares
export default function PageLayout({ title, description, icon, children }: PageLayoutProps) {
  return (
    <>
      <header className="page-header">
        <PixelIcon name={icon} size={64} />
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </header>
      <div className="page-body">{children}</div>
    </>
  );
}

export function ContentSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="content-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function InfoCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="info-card" data-looks-pressable={`Category: ${title}`}>
      <strong>{title}</strong>
      <span>{children}</span>
    </div>
  );
}

// An outside link that search engines should not follow
export function LinkButton({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow noopener noreferrer"
      className={vintageButtonClass()}
      data-track={children}
    >
      {children}
    </a>
  );
}
