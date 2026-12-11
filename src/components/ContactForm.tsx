"use client";

import { type FormEvent, useState } from "react";
import VintageButton from "./VintageButton";

const CONTACT_EMAIL = "robwilliamsdeveloper@gmail.com";

type FieldName = "name" | "email" | "message";

export default function ContactForm() {
  const [error, setError] = useState<{ field: FieldName; text: string } | null>(null);
  const [sent, setSent] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (field: FieldName) => String(data.get(field)).trim();
    const name = read("name");
    const email = read("email");
    const message = read("message");

    const fail = (field: FieldName, text: string) => {
      setError({ field, text });
      setSent(false);
      form.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
    };

    if (!name || !email || !message) {
      fail(
        !name ? "name" : !email ? "email" : "message",
        "Name, email, and a message are required."
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fail("email", "Enter a valid email address.");
      return;
    }

    setError(null);
    const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  }

  const fieldProps = (field: FieldName) => ({
    name: field,
    className: "form-input",
    required: true,
    "aria-invalid": error?.field === field,
    "aria-describedby": error?.field === field ? "contact-error" : undefined,
  });

  return (
    <form className="contact-form" id="contact-form" onSubmit={onSubmit} noValidate>
      <div className="form-row">
        <label className="form-label" htmlFor="contact-user-name">
          Name
        </label>
        <input
          {...fieldProps("name")}
          id="contact-user-name"
          type="text"
          placeholder="Enter your name"
          autoComplete="name"
        />
      </div>

      <div className="form-row">
        <label className="form-label" htmlFor="contact-user-email">
          Email
        </label>
        <input
          {...fieldProps("email")}
          id="contact-user-email"
          type="email"
          placeholder="Enter your email address"
          autoComplete="email"
        />
      </div>

      <div className="form-row">
        <label className="form-label" htmlFor="contact-message">
          Message
        </label>
        <textarea
          {...fieldProps("message")}
          id="contact-message"
          rows={5}
          placeholder="Enter your message"
        />
      </div>

      {error && (
        <p className="form-note error" id="contact-error" role="alert">
          {error.text}
        </p>
      )}

      {sent && (
        <p className="form-note success" role="status">
          Your email app should open with this message addressed to {CONTACT_EMAIL}.
        </p>
      )}

      <div className="form-row">
        <VintageButton type="submit">Send Message</VintageButton>
      </div>
    </form>
  );
}

// Puts the form where the markdown asks for it, or after the text
export function ContactPageBody({ html }: { html: string }) {
  const [before, after] = html.split(/<p>\s*CONTACT_FORM_SLOT\s*<\/p>|CONTACT_FORM_SLOT/);

  return (
    <>
      <div className="prose" dangerouslySetInnerHTML={{ __html: before }} />
      <ContactForm />
      {after && <div className="prose" dangerouslySetInnerHTML={{ __html: after }} />}
    </>
  );
}
