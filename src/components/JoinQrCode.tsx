"use client";

import { useEffect, useState } from "react";
import { qrMatrix } from "@/lib/qr";

/**
 * A QR code for the address of the page it is shown on, so a student on a computer or at the projector can
 * scan it with a phone instead of typing the web address. If the address contains ?code=... the code is
 * carried along. The address is read in the browser, so it is right for every deployment (Vercel or the
 * university's own server).
 */
export function JoinQrCode() {
  const [address, setAddress] = useState<string | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.hash = "";
    setAddress(url.toString());
  }, []);

  if (!address) return null;

  let matrix: boolean[][];
  try {
    matrix = qrMatrix(address);
  } catch {
    return null; // address too long for the code: show nothing rather than a broken picture
  }

  const quiet = 4; // the white border a scanner needs around the code
  const total = matrix.length + quiet * 2;
  let path = "";
  matrix.forEach((row, r) =>
    row.forEach((dark, c) => {
      if (dark) path += `M${c + quiet} ${r + quiet}h1v1h-1z`;
    })
  );

  return (
    <div className="flex items-center gap-4 border-t border-tw-grey-light pt-5">
      <svg
        viewBox={`0 0 ${total} ${total}`}
        width={112}
        height={112}
        role="img"
        aria-label="QR code for this page"
        shapeRendering="crispEdges"
        className="shrink-0 rounded-md border border-tw-grey-light"
      >
        <rect width={total} height={total} fill="#ffffff" />
        <path d={path} fill="#000000" />
      </svg>
      <div className="flex flex-col gap-1 text-left">
        <span className="text-sm font-bold text-tw-navy">Join from your phone</span>
        <span className="text-xs text-tw-grey leading-relaxed">
          Open your phone&rsquo;s camera and point it at this code. It opens this page, so you don&rsquo;t have to type
          the address.
        </span>
      </div>
    </div>
  );
}
