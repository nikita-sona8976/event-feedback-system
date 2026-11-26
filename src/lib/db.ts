import fs from "node:fs/promises";
import path from "node:path";
import type { EventItem, FeedbackItem } from "./types";
import type { FeedbackInput } from "./validation";

const SEED_EVENTS: Omit<EventItem, "id">[] = [
  {
    title: "Product Design Summit",
    date: "2026-12-04",
    location: "Pune Convention Centre, Pune",
    summary: "A full day of talks and workshops on research-led product design.",
  },
  {
    title: "Cloud Native Meetup",
    date: "2026-12-12",
    location: "Hinjewadi Tech Park, Pune",
    summary: "Lightning talks on Kubernetes, observability and platform engineering.",
  },
  {
    title: "Women in Tech Leadership Forum",
    date: "2027-01-09",
    location: "The Lalit, Mumbai",
    summary: "Panels and mentoring circles with engineering and product leaders.",
  },
  {
    title: "Open Source Contributor Day",
    date: "2027-01-23",
    location: "Community Hall, Nashik",
    summary: "Pair up with maintainers and ship your first pull request.",
  },
  {
    title: "AI in Healthcare Symposium",
    date: "2027-02-06",
    location: "Online (livestream)",
    summary: "Researchers and clinicians discuss responsible use of machine learning.",
  },
  {
    title: "Startup Pitch Night",
    date: "2027-02-20",
    location: "Innovation Hub, Nagpur",
    summary: "Ten early-stage founders pitch to a panel of investors and operators.",
  },
];

type FeedbackStore = {
  events: EventItem[];
  feedback: FeedbackItem[];
};

const globalForStore = globalThis as unknown as { __feedbackStoreLock?: Promise<void> };

function getStorePath(): string {
  if (process.env.DATABASE_PATH) {
    return path.resolve(process.cwd(), process.env.DATABASE_PATH);
  }
  if (process.env.VERCEL) {
    return path.join("/tmp", "event-feedback-data", "feedback.json");
  }
  return path.resolve(process.cwd(), "./data/feedback.json");
}

function createSeedEvents(): EventItem[] {
  return SEED_EVENTS.map((event, index) => ({
    id: index + 1,
    ...event,
  }));
}

async function withLock<T>(operation: () => Promise<T>): Promise<T> {
  const previous = globalForStore.__feedbackStoreLock ?? Promise.resolve();
  let release!: () => void;
  globalForStore.__feedbackStoreLock = new Promise<void>((resolve) => {
    release = resolve;
  });

  await previous;
  try {
    return await operation();
  } finally {
    release();
  }
}

async function writeStore(filePath: string, store: FeedbackStore): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, `${JSON.stringify(store, null, 2)}\n`, "utf8");
}

async function readOrInitStore(): Promise<{ filePath: string; store: FeedbackStore }> {
  const filePath = getStorePath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });

  try {
    const raw = await fs.readFile(filePath, "utf8");
    const trimmed = raw.trim();
    if (!trimmed) {
      const seeded: FeedbackStore = { events: createSeedEvents(), feedback: [] };
      await writeStore(filePath, seeded);
      return { filePath, store: seeded };
    }

    const parsed = JSON.parse(trimmed) as Partial<FeedbackStore>;
    const events = Array.isArray(parsed.events) && parsed.events.length > 0 ? parsed.events : createSeedEvents();
    const feedback = Array.isArray(parsed.feedback) ? parsed.feedback : [];
    const store: FeedbackStore = { events, feedback };

    if (!Array.isArray(parsed.events) || parsed.events.length === 0 || !Array.isArray(parsed.feedback)) {
      await writeStore(filePath, store);
    }

    return { filePath, store };
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      const seeded: FeedbackStore = { events: createSeedEvents(), feedback: [] };
      await writeStore(filePath, seeded);
      return { filePath, store: seeded };
    }
    throw error;
  }
}

export async function ensureDb(): Promise<void> {
  await withLock(async () => {
    await readOrInitStore();
  });
}

export async function listEvents(): Promise<EventItem[]> {
  return withLock(async () => {
    const { store } = await readOrInitStore();
    return [...store.events].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  });
}

export async function getEvent(id: number): Promise<EventItem | undefined> {
  return withLock(async () => {
    const { store } = await readOrInitStore();
    return store.events.find((event) => event.id === id);
  });
}

export async function createFeedback(input: FeedbackInput, eventName: string): Promise<FeedbackItem> {
  return withLock(async () => {
    const { filePath, store } = await readOrInitStore();
    const nextId = store.feedback.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const item: FeedbackItem = {
      id: nextId,
      eventId: input.eventId,
      eventName,
      participantName: input.participantName,
      email: input.email,
      rating: input.rating,
      comment: input.comment,
      createdAt: new Date().toISOString(),
    };

    store.feedback.push(item);
    await writeStore(filePath, store);
    return item;
  });
}

export async function listFeedback(eventId?: number): Promise<FeedbackItem[]> {
  return withLock(async () => {
    const { store } = await readOrInitStore();
    const filtered =
      eventId === undefined ? store.feedback : store.feedback.filter((item) => item.eventId === eventId);

    return [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
  });
}

export async function getFeedbackStats(): Promise<{ total: number; average: number | null }> {
  return withLock(async () => {
    const { store } = await readOrInitStore();
    const total = store.feedback.length;
    if (total === 0) {
      return { total: 0, average: null };
    }

    const sum = store.feedback.reduce((acc, item) => acc + item.rating, 0);
    return { total, average: sum / total };
  });
}