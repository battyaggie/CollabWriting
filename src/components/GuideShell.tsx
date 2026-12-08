"use client";

import Link from "next/link";

interface Props {
  title: string;
  html: string;
  /** Where the other guide is, shown as a link. */
  other?: { href: string; label: string };
  back: { href: string; label: string };
}

/** Shows one of the help guides (HTML text from src/content) with a button to print it or save it as a PDF. */
export function GuideShell({ title, html, other, back }: Props) {
  return (
    <div className="guide-page">
      <div className="guide-bar no-print">
        <Link href={back.href} className="text-sm text-tw-blue underline">
          {back.label}
        </Link>
        {other && (
          <Link href={other.href} className="text-sm text-tw-blue underline">
            {other.label}
          </Link>
        )}
        <span className="flex-1" />
        <button type="button" className="tw-btn tw-btn-secondary" onClick={() => window.print()}>
          Print / Save as PDF
        </button>
      </div>
      <article className="guide">
        <div className="guide-title">
          <span>FH TECHNIKUM WIEN · ENGLISH</span>
          <h1>Collaborative Writing</h1>
          <p>{title}</p>
        </div>
        {/* The text comes from our own files in src/content, never from users. */}
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </article>
    </div>
  );
}
