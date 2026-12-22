"use client";

import { type FormEvent, type ReactNode, useState } from "react";
import { CONTACT_EMAIL } from "@/lib/site";
import { track } from "@/lib/track";
import VintageButton from "./VintageButton";

type FieldName = "name" | "email" | "message";

interface FormRowProps {
  field: FieldName;
  label: string;
  hint: string;
  children: ReactNode;
}

function FormRow({ field, label, hint, children }: FormRowProps) {
  return (
    <div className="form-row">
      <label className="form-label" htmlFor={`contact-${field}`}>
        {label}
      </label>
      <p className="form-hint" id={`contact-${field}-hint`}>
        {hint}
      </p>
      {children}
    </div>
  );
}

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

    const fail = (field: FieldName, problem: "empty" | "invalid", text: string) => {
      track("form_blocked", { form_problem: `${field} ${problem}` });
      setError({ field, text });
      setSent(false);
      form.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
    };

    if (!name || !email || !message) {
      fail(
        !name ? "name" : !email ? "email" : "message",
        "empty",
        "Fill in your name, email and message."
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fail("email", "invalid", "Enter a valid email address.");
      return;
    }

    setError(null);
    track("generate_lead");
    const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  }

  const fieldProps = (field: FieldName) => ({
    id: `contact-${field}`,
    name: field,
    className: "form-input",
    required: true,
    "aria-invalid": error?.field === field,
    "aria-describedby": `contact-${field}-hint${error?.field === field ? " contact-error" : ""}`,
  });

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      <FormRow field="name" label="Your name" hint="First name is plenty.">
        <input {...fieldProps("name")} type="text" autoComplete="name" />
      </FormRow>

      <FormRow field="email" label="Where can I reply?" hint="An email address, so I can write back.">
        <input {...fieldProps("email")} type="email" autoComplete="email" />
      </FormRow>

      <FormRow field="message" label="What's up?" hint="A project, a question or just hello.">
        <textarea {...fieldProps("message")} rows={5} />
      </FormRow>

      {error && (
        <p className="form-note error" id="contact-error" role="alert">
          {error.text}
        </p>
      )}

      {sent && (
        <p className="form-note success" role="status">
          Your email app should open with your note. If not, write to {CONTACT_EMAIL}.
        </p>
      )}

      <VintageButton type="submit" size="lg">
        Send
      </VintageButton>
      <p className="form-hint mt-2">Opens your email app with the note filled in.</p>
    </form>
  );
}
