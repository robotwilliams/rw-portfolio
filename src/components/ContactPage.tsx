"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { every } from "@/lib/every";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/site";
import { placeOf, track } from "@/lib/track";
import ContactForm from "./ContactForm";
import { ContentSection } from "./PageLayout";
import PixelGlyph from "./PixelGlyph";
import PixelIcon from "./PixelIcon";
import VintageButton from "./VintageButton";

const STATUS_MS = 2000;
const COPIED = "Email address copied.";
const SELECTED = "Email address selected.";

function CopyEmail() {
  const [status, setStatus] = useState("");
  const copied = status === COPIED;
  const addressRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), STATUS_MS);
    return () => clearTimeout(timer);
  }, [status]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setStatus(COPIED);
      track("email_copy", { source_window: placeOf(addressRef.current) });
    } catch {
      // Some browsers block copying, so select the address instead
      if (addressRef.current) getSelection()?.selectAllChildren(addressRef.current);
      setStatus(SELECTED);
    }
  };

  return (
    <div className="copy-email">
      <a href={`mailto:${CONTACT_EMAIL}`} ref={addressRef}>
        {CONTACT_EMAIL}
      </a>
      <VintageButton
        type="button"
        variant="face"
        className={copied ? "is-copied" : undefined}
        onClick={copy}
      >
        <PixelGlyph name={copied ? "check" : "copy"} />
        {copied ? "Copied" : "Copy"}
      </VintageButton>
      <span className="sr-only" role="status">
        {status}
      </span>
    </div>
  );
}

function SocialCards() {
  return (
    <ul className="social-cards">
      {SOCIAL_LINKS.map(({ name, handle, url, icon }) => (
        <li key={name}>
          <a
            className="social-card"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            data-track={name}
          >
            <PixelIcon name={icon} />
            <span>
              <strong>{name}</strong>
              {handle}
            </span>
            <PixelGlyph name="arrow-out" />
          </a>
        </li>
      ))}
    </ul>
  );
}

const everySecond = every(1000);

const getSeattleTime = () =>
  new Date().toLocaleTimeString("en-US", {
    timeZone: "America/Los_Angeles",
    hour: "numeric",
    minute: "2-digit",
  });

function HomeBase() {
  const time = useSyncExternalStore(everySecond, getSeattleTime, () => null);

  return (
    <div className="home-base">
      <PixelIcon name="home" />
      <p>
        <strong>Seattle, Washington</strong>
        My clock says
      </p>
      <p className="lcd">{time}</p>
    </div>
  );
}

// What the Contact window shows under its header
export default function ContactPage({ html }: { html: string }) {
  return (
    <>
      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      <ContentSection title="Email Me">
        <CopyEmail />
      </ContentSection>
      <ContentSection title="Elsewhere">
        <SocialCards />
      </ContentSection>
      <ContentSection title="Send a Note">
        <ContactForm />
      </ContentSection>
      <ContentSection title="Home Base">
        <HomeBase />
      </ContentSection>
    </>
  );
}
