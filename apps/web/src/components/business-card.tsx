import type { Contact } from "@/lib/directory";

const artwork: Record<string, string> = {
  Forma: "forma",
  Orbit: "orbit",
  "Mori Studio": "mori",
  Layers: "layers",
  Bloom: "bloom",
  "Sora Architects": "sora",
  "Studio Sol": "sol",
  Outline: "outline",
  Kinu: "kinu",
};

// The demo cards are typeset from fictional data. A real card is a separate
// source image and must never be regenerated from a person's current profile.
export function BusinessCard({ contact }: { contact: Contact }) {
  const { name, title, company, email, phone } = contact;
  const theme = artwork[company];
  return (
    <span className={`business-card ${theme}`} aria-hidden="true"
      style={{ backgroundImage: `url(/cards/${theme}.svg)` }}>
      <span className="wordmark">
        {theme === "mori" ? <>Mori<small>Studio</small></> :
          theme === "sora" ? <>SORA<small>Architects</small></> :
          theme === "bloom" ? <>Bloom<sup>®</sup></> : company}
      </span>
      <span className="print-name">{name}</span>
      <span className="print-title">{title}</span>
      <span className="print-info">{email}<br />{phone}</span>
    </span>
  );
}
