import type { ReactNode } from "react";
import PixelIcon, { type IconName } from "./PixelIcon";
import VintageButton, { vintageButtonClass } from "./VintageButton";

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
    <div className="info-card">
      <strong>{title}</strong>
      <span>{children}</span>
    </div>
  );
}

export function LinkButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={vintageButtonClass()}>
      {children}
    </a>
  );
}

export function LoadingMessage() {
  return (
    <p className="message" role="status">
      Loading content...
    </p>
  );
}

export function ErrorMessage({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <div className="message" role="alert">
      <h2>{title}</h2>
      <VintageButton onClick={onRetry}>Try Again</VintageButton>
    </div>
  );
}
