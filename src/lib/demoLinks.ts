import { useEffect, useState } from "react";
import { listOpenSessions } from "./db/sessions";

/** Direct links into the open demo session, so no button lands on a list or a dead route. */
export interface DemoLinks {
  book: string;
  queue: string;
  assistant: string;
  sms: string;
  studio: string;
}

type OpenSession = { id: string; chamberId: string } | null;

let cache: Promise<OpenSession> | null = null;

function loadOpenSession(): Promise<OpenSession> {
  if (!cache) {
    cache = listOpenSessions()
      .then((sessions) => {
        const first = sessions[0];
        return first ? { id: first.id, chamberId: first.chamber_id } : null;
      })
      .catch(() => {
        cache = null;
        return null;
      });
  }
  return cache;
}

export function linksFor(open: OpenSession): DemoLinks {
  return {
    book: open ? `/book/${open.chamberId}` : "/#chambers",
    queue: open ? `/q/${open.id}` : "/#chambers",
    assistant: open ? `/assistant/${open.id}` : "/assistant",
    sms: open ? `/demo/sms/${open.id}` : "/assistant",
    studio: open ? `/demo/studio/${open.id}` : "/demo/studio",
  };
}

export function useDemoLinks(): DemoLinks {
  const [open, setOpen] = useState<OpenSession>(null);
  useEffect(() => {
    let alive = true;
    loadOpenSession().then((value) => {
      if (alive) setOpen(value);
    });
    return () => {
      alive = false;
    };
  }, []);
  return linksFor(open);
}
