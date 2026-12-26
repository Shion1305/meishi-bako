import { useState } from "react";
import { ArrowRight, Mail, MapPin, Phone, ScanLine } from "lucide-react";
import type { Contact } from "@/lib/directory";
import { BusinessCard } from "./business-card";
import { Copy, Dialog, Favorite } from "./controls";

export function Profile({ contact, close, toggle, browseTag }: {
  contact: Contact;
  close: () => void;
  toggle: () => void;
  browseTag: (tag: string) => void;
}) {
  const [feedback, setFeedback] = useState("");
  return (
    <Dialog title="Contact details" close={close}>
      <BusinessCard contact={contact} />
      <div className="identity">
        <div><h2>{contact.name}</h2><p>{contact.title} · {contact.company}</p></div>
        <Favorite contact={contact} toggle={toggle} />
      </div>
      <div className="details">
        <div><Mail />{contact.email}<Copy value={contact.email} notify={setFeedback} /></div>
        <div><Phone />{contact.phone}<Copy value={contact.phone} notify={setFeedback} /></div>
        <div><MapPin />{contact.location}</div>
      </div>
      <div className="tags">{contact.tags.map(tag =>
        <button key={tag} onClick={() => browseTag(tag)}>{tag}</button>)}</div>
      <h3>Notes</h3><p>{contact.note}</p>
      <span role="status" className="feedback">{feedback}</span>
    </Dialog>
  );
}

export function SampleScan({ samples, close, show }: {
  samples: Contact[];
  close: () => void;
  show: (contact: Contact) => void;
}) {
  const [index, setIndex] = useState(0);
  const [review, setReview] = useState(false);
  const sample = samples[index];
  return (
    <Dialog title={review ? "Review sample" : "Sample scan"} close={close}>
      <BusinessCard contact={sample} />
      {review ? (
        <>
          <p>Compare the sample details with the printed card.</p>
          <dl>
            {Object.entries({ Name: sample.name, Company: sample.company, Title: sample.title,
              Email: sample.email, Phone: sample.phone }).map(([key, value]) =>
              <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
          </dl>
          <div className="actions">
            <button className="secondary" onClick={() => setReview(false)}>Back</button>
            <button className="primary" onClick={() => show(sample)}>View profile <ArrowRight /></button>
          </div>
        </>
      ) : (
        <>
          <p>Try the review flow with a fictional card. This preview uses prefilled details. Camera access and OCR are planned for a later release.</p>
          <div className="actions">
            <button className="secondary" onClick={() => setIndex((index + 1) % samples.length)}>Next card</button>
            <button className="primary" onClick={() => setReview(true)}><ScanLine />Review details</button>
          </div>
        </>
      )}
    </Dialog>
  );
}
