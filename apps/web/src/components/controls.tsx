import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy as CopyIcon, Ellipsis, Mail, Phone, Star, UserRound, X } from "lucide-react";
import type { Contact } from "@/lib/directory";

export function Dialog({ title, close, children }: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={close}
      onClick={e => { if (e.target === ref.current) close(); }}>
      <div className="dialog-body">
        <div className="dialog-header">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}><X /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Menu({ label, trigger, children, className = "" }: {
  label: string;
  trigger: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(e: Event) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  return (
    <div className="menu" ref={root} onKeyDown={e => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    }}>
      <button ref={button} className={className} aria-label={label} aria-expanded={open}
        onClick={() => setOpen(!open)}>{trigger}</button>
      {open && <div className="popover" onClick={() => setOpen(false)}>{children}</div>}
    </div>
  );
}

export function Favorite({ contact, toggle }: { contact: Contact; toggle: () => void }) {
  return (
    <button className="icon favorite" aria-label={`Favorite ${contact.name}`}
      aria-pressed={contact.favorite} onClick={toggle}>
      <Star fill={contact.favorite ? "currentColor" : "none"} />
    </button>
  );
}

export function Copy({ value, children, notify }: {
  value: string;
  children?: ReactNode;
  notify: (text: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      notify("Copied to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      notify("Clipboard unavailable. Select the text in the profile to copy it.");
    }
  }
  return (
    <button onClick={copy} className={children ? "" : "icon"} aria-label={children ? undefined : "Copy " + value}>
      {children ?? (copied ? <Check /> : <CopyIcon />)}
    </button>
  );
}

export function ContactMenu({ contact, show, notify }: {
  contact: Contact;
  show: () => void;
  notify: (text: string) => void;
}) {
  return (
    <Menu label={`Actions for ${contact.name}`} trigger={<Ellipsis />} className="icon">
      <button onClick={show}><UserRound />View profile</button>
      <Copy value={contact.email} notify={notify}><Mail />Copy email</Copy>
      <Copy value={contact.phone} notify={notify}><Phone />Copy phone</Copy>
    </Menu>
  );
}
