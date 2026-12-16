export type Lang = "bn" | "en";

/** Text that can be written in both languages. */
export type BiText = { bn: string; en: string };

export type Occasion =
  | "wedding"
  | "holud"
  | "walima"
  | "engagement"
  | "birthday"
  | "aqiqah"
  | "anniversary"
  | "other";

export type EventItem = {
  id: string;
  kind: Occasion;
  title: BiText;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  endTime?: string;
  venueName: BiText;
  address: BiText;
  lat?: number;
  lng?: number;
  dressCode?: BiText;
  /** Up to 6 hex colours shown as a dress-code palette. */
  dressColors?: string[];
  note?: BiText;
};

/** One step of the big day's run of show. */
export type ScheduleItem = { id: string; time: string; title: BiText; icon: string };

export type RsvpSide = "a" | "b";

export type Person = {
  name: BiText;
  parents: BiText; // e.g. "Son of Mr. & Mrs. X"
  photo?: string;
};

export type StoryItem = { id: string; year: string; title: BiText; text: BiText };

export type Contact = { id: string; label: BiText; phone: string };

export type InvitationData = {
  occasion: Occasion;
  /** Wedding style: two hosts. Birthday style: only `hostA` is used. */
  hostA: Person;
  hostB: Person;
  headline: BiText; // e.g. "Together with their families"
  message: BiText; // invitation paragraph
  quote?: BiText; // a verse or line shown near the top
  heroImage?: string;
  events: EventItem[];
  story: StoryItem[];
  gallery: string[];
  contacts: Contact[];
  music?: { url: string; title: string } | null;
  opening: string; // id of an opening animation
  accent?: string; // optional override of the design's accent colour
  countdown: boolean;
  rsvp: { enabled: boolean; deadline?: string; maxHeadcount: number; askSide?: boolean };
  /** Email the owner on every new RSVP and wish (default on). */
  notifyEmail?: boolean;
  /** Opens the message with Bismillah (Arabic + translation). */
  bismillah?: boolean;
  /** "Save the date" card the guest taps to reveal the date. */
  dateReveal?: boolean;
  /** Run of show for the main day. */
  schedule?: ScheduleItem[];
  wishes: { enabled: boolean; moderate: boolean };
  sections: {
    story: boolean;
    gallery: boolean;
    contacts: boolean;
    map: boolean;
    dressCode?: boolean;
    schedule?: boolean;
  };
  defaultLang: Lang;
  /** Which languages the invitation is written in. "both" shows guests a বাং/EN switch. Default "both". */
  langMode?: Lang | "both";
  hashtag?: string;
};

export type Invitation = {
  id: string;
  slug: string;
  design: string;
  status: "draft" | "published";
  data: InvitationData;
  owner_id?: string;
  created_at?: string;
  published_at?: string | null;
  plan?: string;
};

export type Group = {
  id: string;
  invitation_id: string;
  code: string;
  name: string;
  event_ids: string[];
};

export type Guest = {
  id: string;
  invitation_id: string;
  code: string;
  name: string;
  phone?: string | null;
  group_id?: string | null;
  max_headcount: number;
  opened_at?: string | null;
  open_count: number;
  reminded_at?: string | null;
  created_at?: string;
};

export type Rsvp = {
  id: string;
  invitation_id: string;
  guest_id?: string | null;
  event_id: string;
  name: string;
  phone?: string | null;
  attending: boolean;
  headcount: number;
  side?: RsvpSide | null;
  note?: string | null;
  created_at: string;
};

export type Wish = {
  id: string;
  invitation_id: string;
  guest_id?: string | null;
  name: string;
  message: string;
  approved: boolean;
  created_at: string;
};

/** Who is looking at an invitation page. */
export type Viewer = {
  guest?: Pick<Guest, "id" | "name" | "max_headcount" | "code"> | null;
  group?: Pick<Group, "id" | "name" | "event_ids" | "code"> | null;
};
