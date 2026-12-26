"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDownWideNarrow, Building2, Check, ChevronDown, ChevronRight,
  CircleHelp, Clock3, LayoutGrid, List, Menu as MenuIcon, ScanLine,
  Search, SearchX, SlidersHorizontal, Star, UsersRound, X,
} from "lucide-react";
import type { Contact } from "@/lib/directory";
import { BusinessCard } from "./business-card";
import { ContactMenu, Dialog, Favorite, Menu } from "./controls";
import { Profile, SampleScan } from "./profile";

const sections = [
  ["All contacts", UsersRound],
  ["Favorites", Star],
  ["Companies", Building2],
  ["Recently viewed", Clock3],
] as const;
const colors: Record<string, string> = {
  Clients: "#f17656", Partners: "#618ae7", Design: "#aa83e6",
  Technology: "#50ac89", Conference: "#ebae41",
};
const sorts = ["Recently added", "Name A–Z", "Name Z–A", "Company"];
type View = "grid" | "list";

function Sidebar({ selected, go, about }: {
  selected: string;
  go: (name: string) => void;
  about: () => void;
}) {
  return (
    <>
      <div className="brand">
        <svg viewBox="0 0 38 36" aria-hidden="true">
          <rect x="1" y="10" width="29" height="21" rx="4" transform="rotate(-16 1 10)" />
          <rect x="7" y="11" width="30" height="22" rx="4" stroke="var(--sidebar)" strokeWidth="2"/>
          <path d="M13 18h9" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
        </svg>
        Meishi Bako
      </div>
      <nav aria-label="Directory">
        {sections.map(([key, Icon]) =>
          <button key={key} aria-current={selected === key ? "page" : undefined} onClick={() => go(key)}>
            <Icon />{key}
          </button>)}
        <h2>Tags</h2>
        {Object.entries(colors).map(([tag, color]) =>
          <button key={tag} aria-current={selected === tag ? "page" : undefined} onClick={() => go(tag)}>
            <span className="dot" style={{ background: color }} />{tag}
          </button>)}
      </nav>
      <button className="account" onClick={about}>
        <span className="avatar">AM</span>
        <span>Alex Morgan<small>Demo workspace</small></span>
        <ChevronRight />
      </button>
    </>
  );
}

function Controls({ view, setView, sort, setSort, city, setCity, locations, recent }: {
  recent: boolean;
  view: View;
  setView: (v: View) => void;
  sort: string;
  setSort: (s: string) => void;
  city: string;
  setCity: (c: string) => void;
  locations: string[];
}) {
  return (
    <div className="controls">
      <Menu label="Filter by location" className={`secondary ${city ? "active" : ""}`}
        trigger={<><SlidersHorizontal /><span>Filter</span></>}>
        <strong>Location</strong>
        {["", ...locations].map(loc =>
          <button key={loc} onClick={() => setCity(loc)}>{loc || "All locations"}{city === loc && <Check />}</button>)}
      </Menu>
      <Menu label={`Sort by ${sort}`} className="secondary"
        trigger={<><ArrowDownWideNarrow /><span>{sort}</span><ChevronDown className="chevron" /></>}>
        {(recent ? ["Last viewed", ...sorts] : sorts).map(item =>
          <button key={item} onClick={() => setSort(item)}>{item}{sort === item && <Check />}</button>)}
      </Menu>
      <div className="view" role="group" aria-label="Contact display">
        <button aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => setView("grid")}><LayoutGrid /></button>
        <button aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")}><List /></button>
      </div>
    </div>
  );
}

export function Directory({ initialContacts }: { initialContacts: Contact[] }) {
  const [contacts, setContacts] = useState(initialContacts);
  const [section, setSection] = useState<string>("All contacts");
  const [company, setCompany] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState(sorts[0]);
  const [city, setCity] = useState("");
  const [view, setView] = useState<View>("grid");
  const [profileID, setProfileID] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const [modal, setModal] = useState<"nav" | "about" | "scan" | null>(null);
  const [message, setMessage] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    function keyboard(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !document.querySelector("dialog[open]")) {
        e.preventDefault();
        search.current?.select();
      }
    }
    window.addEventListener("keydown", keyboard);
    return () => {
      window.removeEventListener("keydown", keyboard);
      clearTimeout(timer.current);
    };
  }, []);

  function notify(text: string) {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 2600);
  }
  function go(name: string) {
    setSection(name);
    setProfileID("");
    setModal(null);
    setCompany("");
    setCity("");
    setQuery("");
    setSort(name === "Recently viewed" ? "Last viewed" : sorts[0]);
    window.scrollTo(0, 0);
  }
  function show(c: Contact) {
    setModal(null);
    setProfileID(c.id);
    setRecent(ids => [c.id, ...ids.filter(id => id !== c.id)]);
  }
  function toggle(id: string) {
    setContacts(items => items.map(c => c.id === id ? { ...c, favorite: !c.favorite } : c));
  }

  const profile = contacts.find(c => c.id === profileID);
  const companies = section === "Companies" && !company;
  const terms = query.toLowerCase().trim().split(/\s+/);
  const scoped = contacts.filter(c => {
    if (section === "Favorites") return c.favorite;
    if (section === "Recently viewed") return recent.includes(c.id);
    if (section in colors) return c.tags.includes(section);
    return !company || c.company === company;
  });
  const matches = scoped.filter(c => {
    const fields = [c.name, c.title, c.company, c.email, c.phone, c.location, c.note, ...c.tags].join(" ").toLowerCase();
    return (!city || c.location === city) && terms.every(term => fields.includes(term));
  }).sort((a, b) => {
    if (sort === "Name A–Z") return a.name.localeCompare(b.name);
    if (sort === "Name Z–A") return b.name.localeCompare(a.name);
    if (sort === "Company") return a.company.localeCompare(b.company);
    if (sort === "Last viewed") return recent.indexOf(a.id) - recent.indexOf(b.id);
    return b.addedOn.localeCompare(a.addedOn);
  });
  const groups = [...new Set(matches.map(c => c.company))].sort();
  const count = companies ? groups.length : matches.length;
  const sidebar = <Sidebar selected={section} go={go} about={() => setModal("about")} />;

  return (
    <div className="workspace">
      <aside>{sidebar}</aside>
      <main>
        <header>
          <button className="icon mobile" aria-label="Open navigation" onClick={() => setModal("nav")}><MenuIcon /></button>
          <div className="search">
            <Search />
            <input ref={search} placeholder="Search contacts" aria-label="Search contacts"
              value={query} onChange={e => setQuery(e.target.value)}
              onKeyDown={e => { if (e.key === "Escape") setQuery(""); }} />
            {query ? <button className="icon" aria-label="Clear search" onClick={() => setQuery("")}><X /></button>
              : <kbd>⌘ K</kbd>}
          </div>
          <button className="icon help" aria-label="About this preview" onClick={() => setModal("about")}><CircleHelp /></button>
          <button className="primary scan" onClick={() => setModal("scan")}><ScanLine />Scan demo</button>
        </header>
        <div className="content">
          {company && <button className="back" onClick={() => go("Companies")}>Companies <ChevronRight /></button>}
          <div className="toolbar">
            <div className="page-title">
              <h1>{company || section}</h1>
              <span aria-live="polite">{count}</span>
            </div>
            {!companies && <Controls recent={section === "Recently viewed"} view={view} setView={setView} sort={sort} setSort={setSort}
              city={city} setCity={setCity} locations={[...new Set(scoped.map(c => c.location))].sort()} />}
          </div>
          {city && <button className="chip" onClick={() => setCity("")}>{city} <X /></button>}
          {count === 0 ? (
            <div className="empty">
              <SearchX size={32} />
              <h2>{query || city ? "No matches" : "No contacts here yet"}</h2>
              <p>{query || city ? "Try another name, tag or location." :
                section === "Favorites" ? "Select the star next to a name to add a favorite." :
                "Open a profile to find it here later."}</p>
              <button className="secondary" onClick={() => {
                if (query || city) { setQuery(""); setCity(""); } else go("All contacts");
              }}>{query || city ? "Clear filters" : "All contacts"}</button>
            </div>
          ) : companies ? (
            <div className="company-list">{groups.map(group => {
              const members = matches.filter(c => c.company === group);
              return (
                <button key={group} onClick={() => { setCompany(group); setQuery(""); }}>
                  <BusinessCard contact={members[0]} />
                  <span>{group}<small>{members.length} {members.length === 1 ? "contact" : "contacts"}</small></span>
                  <ChevronRight />
                </button>
              );
            })}</div>
          ) : (
            <div className={`contacts ${view}`}>
              {matches.map(c =>
                <article key={c.id}>
                  <button className="card-hit" aria-label={`Open ${c.name}`} onClick={() => show(c)}>
                    <BusinessCard contact={c} />
                    <span className="caption">
                      <strong>{c.name}</strong><span>{c.title} <b>·</b> {c.company}</span>
                    </span>
                    <span className="email">{c.email}</span>
                  </button>
                  <div className="card-actions">
                    <Favorite contact={c} toggle={() => toggle(c.id)} />
                    <ContactMenu contact={c} show={() => show(c)} notify={notify} />
                  </div>
                </article>)}
            </div>
          )}
        </div>
      </main>
      {modal === "nav" && <Dialog title="Navigation" close={() => setModal(null)}>{sidebar}</Dialog>}
      {modal === "about" && <Dialog title="About Meishi Bako" close={() => setModal(null)}>
        <p>This is a preview of a self-hosted business card directory. All contacts and cards are fictional.</p>
        <h3>Explore the directory</h3>
        <p>Press ⌘ K or Ctrl K to search details and notes. Open a company to find teammates, or star a contact to save it to Favorites.</p>
        <h3>Demo workspace</h3>
        <p>Changes last until you reload. This preview doesn’t accept personal data or use your camera.</p>
        <div className="actions"><button className="primary" onClick={() => setModal(null)}>Got it</button></div>
      </Dialog>}
      {modal === "scan" && <SampleScan samples={contacts} close={() => setModal(null)} show={show} />}
      {profile && <Profile contact={profile} close={() => setProfileID("")} toggle={() => toggle(profile.id)} browseTag={go} />}
      {message && <div className="toast" role="status">{message}</div>}
    </div>
  );
}
