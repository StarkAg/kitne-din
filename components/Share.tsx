"use client";
import { useState } from "react";
import type { Operator } from "@/lib/pick";

export type Card = {
  title: string; sub: string; url: string; brand: string;
  sides: { who: Operator; name: string; big: string; tag: string; win: boolean; line: string }[];
};
const PAINT = { jio: "#1238C9", airtel: "#D6002A" }, INK = "#14151A", W = 1080, H = 1350;

/** The comparison as a tall picture. The browser shapes the Hindi, so it is always right. */
async function picture({ title, sub, sides, url, brand }: Card): Promise<File> {
  const cv = document.createElement("canvas"), c = cv.getContext("2d")!, css = getComputedStyle(document.documentElement);
  cv.width = W; cv.height = H;
  const head = css.getPropertyValue("--khand"), body = css.getPropertyValue("--mukta");
  await Promise.all([document.fonts.load(`700 60px ${head}`, title + brand + "₹0123456789"), document.fonts.load(`700 40px ${body}`, sub)]);
  const write = (text: string, x: number, y: number, px: number, room: number, colour: string, face = head) => {
    let size = px;
    do c.font = `700 ${size}px ${face}`; while (c.measureText(text).width > room && (size -= 2) > 24);
    c.fillStyle = colour; c.fillText(text, x, y);
    return c.measureText(text).width;
  };
  c.fillStyle = "#fff"; c.fillRect(0, 0, W, H);
  c.textAlign = "center";
  write(title, W / 2, 158, 122, W - 96, INK);
  write(sub, W / 2, 238, 46, W - 96, INK, body);
  const top = 300, tall = 800, w = W / sides.length;
  sides.forEach((s, i) => {
    const x = w * i, mid = x + w / 2;
    c.fillStyle = PAINT[s.who]; c.fillRect(x, top, w, tall);
    if (i && sides[0].who === s.who) { c.fillStyle = "#fff"; c.fillRect(x - 4, top, 8, tall); }
    write(s.name, mid, top + 150, 100, w - 60, "#fff");
    write(s.big, mid, top + 440, 300, w - 56, "#fff");
    write(s.line, mid, top + 540, 56, w - 60, "#fff", body);
    if (s.win) {
      c.font = `700 66px ${head}`;
      const wide = Math.min(w - 40, c.measureText(s.tag).width + 64);
      c.fillStyle = "#FFD91A"; c.beginPath(); c.roundRect(mid - wide / 2, top + 612, wide, 112, 10); c.fill();
    }
    write(s.tag, mid, top + 692, 66, w - 88, s.win ? INK : "#fff");
  });
  c.textAlign = "left"; write(brand, 48, 1252, 84, 500, INK);
  c.textAlign = "right"; write(new URL(url).host, W - 48, 1246, 44, 560, INK, body);
  const blob = await new Promise<Blob>((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/png"));
  return new File([blob], "sahi-recharge.png", { type: "image/png" });
}

/** Phones open their own share sheet with the picture. A computer saves it. */
export function Share({ label, saved, text, card }: { label: string; saved: string; text: string; card: Card }) {
  const [done, setDone] = useState(false);
  async function send() {
    const file = await picture(card), data = { files: [file], text: `${text}\n${card.url}` };
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.(data)) {
      try { return await navigator.share(data); } catch (e) { if ((e as Error).name === "AbortError") return; }
    }
    const a = document.createElement("a"), href = URL.createObjectURL(file);
    a.href = href; a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(href), 10_000);
    setDone(true); setTimeout(() => setDone(false), 2500);
  }
  return (
    <button type="button" className="button send" onClick={send}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7.5 8 12 3.5 16.5 8M5 13v7h14v-7" /></svg>
      <span aria-live="polite">{done ? saved : label}</span>
    </button>
  );
}
