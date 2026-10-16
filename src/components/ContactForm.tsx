"use client";

import { CSSProperties, FormEvent, useState } from "react";

const CONTACT_EMAIL = "robwilliamsdeveloper@gmail.com";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setError("Name, email, and a message are required.");
      setSent(false);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Enter a valid email address.");
      setSent(false);
      return;
    }

    setError(null);
    const subject = encodeURIComponent(`Portfolio inquiry from ${trimmedName}`);
    const body = encodeURIComponent(
      `${trimmedMessage}\n\nFrom: ${trimmedName}\nEmail: ${trimmedEmail}`
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  }

  return (
    <form className="contact-form" id="contact-form" onSubmit={onSubmit} noValidate>
      <div className="form-row">
        <label className="form-label" htmlFor="contact-user-name">
          Name
        </label>
        <input
          type="text"
          name="name"
          id="contact-user-name"
          className="form-input retro-input"
          placeholder="Enter your name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          required
        />
      </div>

      <div className="form-row">
        <label className="form-label" htmlFor="contact-user-email">
          Email
        </label>
        <input
          type="email"
          name="email"
          id="contact-user-email"
          className="form-input retro-input"
          placeholder="Enter your email address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          required
        />
      </div>

      <div className="form-row">
        <label className="form-label" htmlFor="contact-message">
          Message
        </label>
        <textarea
          name="message"
          id="contact-message"
          className="form-textarea retro-textarea"
          rows={5}
          placeholder="Enter your message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
        />
      </div>

      {error ? (
        <p className="text-sm" style={{ color: "#800000" }} role="alert">
          {error}
        </p>
      ) : null}

      {sent ? (
        <p className="text-sm" style={{ color: "#004400" }} role="status">
          Your email app should open with this message addressed to {CONTACT_EMAIL}.
        </p>
      ) : null}

      <div className="form-row form-submit">
        <button type="submit" className="retro-button">
          Send Message
        </button>
      </div>
    </form>
  );
}

export function ContactPageBody({
  html,
  className,
  style,
}: {
  html: string;
  className?: string;
  style?: CSSProperties;
}) {
  const parts = html.split(/<p>\s*CONTACT_FORM_SLOT\s*<\/p>|CONTACT_FORM_SLOT/);
  const prose = { className, style };

  if (parts.length < 2) {
    return (
      <>
        <div {...prose} dangerouslySetInnerHTML={{ __html: html }} />
        <ContactForm />
      </>
    );
  }

  return (
    <>
      {parts.map((part, index) => (
        <div key={index}>
          {part ? (
            <div {...prose} dangerouslySetInnerHTML={{ __html: part }} />
          ) : null}
          {index < parts.length - 1 ? <ContactForm /> : null}
        </div>
      ))}
    </>
  );
}
