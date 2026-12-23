export type Config = {
  stock: number;
  a: number;
  b: number;
  order: string;
  pages: number;
  fault: string;
  recovery: string;
  strategy: string;
  speed: number;
  query: string;
  rows: number;
  policy: string;
  error: string;
  outcome: string;
  repeat: string;
  sample: string;
};
export function config(q: URLSearchParams): Config {
  function num(k: string, f: number, min = 1, max = 9999) {
    const v = q.get(k);
    return v && /^\d+$/.test(v) && +v >= min && +v <= max ? +v : f;
  }
  function pick(k: string, values: string[]) {
    const v = q.get(k) || "";
    return values.includes(v) ? v : values[0];
  }
  return {
    stock: num("stock", 20, 0),
    a: num("a", 7),
    b: num("b", 5),
    order: pick("order", ["ab", "ba"]),
    strategy: pick("strategy", ["optimistic", "none", "pessimistic"]),
    pages: +pick("pages", ["237", "60", "500"]),
    fault: pick("fault", ["none", "worker", "save", "notify", "always"]),
    recovery: pick("recovery", ["checkpoint", "restart", "item"]),
    query: pick("query", ["latest", "date"]),
    sample: pick("sample", ["ties", "empty"]),
    rows: +pick("rows", ["60000", "50000", "70000"]),
    policy: pick(
      "policy",
      q.has("step") || q.has("error") ? ["all", "batch"] : ["batch", "all"],
    ),
    error: pick(
      "error",
      q.has("step") || q.has("policy")
        ? ["middle", "first", "last", "none", "date"]
        : ["date", "middle", "first", "last", "none"],
    ),
    outcome: pick("outcome", ["exhaust", "recover", "first", "bad"]),
    repeat: pick("repeat", ["0", "1"]),
    speed: +pick("speed", ["1", "0.5", "2"]),
  };
}
export const strategies = ["none", "optimistic", "pessimistic"];
export function transact(c: Config, strategy: string) {
  const reversed = c.order === "ba",
    first = reversed ? "B" : "A",
    second = reversed ? "A" : "B";
  const x = reversed ? c.b : c.a,
    y = reversed ? c.a : c.b;
  const initial = c.stock,
    ok = x <= initial,
    remaining = initial - (ok ? x : 0);
  const stale = strategy === "none",
    conflict = strategy === "optimistic" && ok;
  const read = stale ? initial : remaining,
    accepted = y <= read;
  const final = accepted ? read - y : remaining;
  const units = (ok ? x : 0) + (accepted ? y : 0),
    balance = initial - units,
    delta = final - balance;
  return {
    first,
    second,
    x,
    y,
    initial,
    ok,
    remaining,
    conflict,
    accepted,
    final,
    units,
    balance,
    delta,
    oversold: Math.max(0, -balance),
    pass: delta === 0 && balance >= 0,
  };
}
export const dates = [
  "2025-11-30 23:59:59.999999",
  "2025-12-01 00:00:00",
  "2025-12-01 12:00:00",
  "2025-12-01 23:59:59.999999",
  "2025-12-02 00:00:00",
  null,
];
export function compareDay(
  after = (s: string) => s >= "2025-12-01" && s < "2025-12-02",
) {
  return dates.map((s, i) => {
    const before = s !== null && s.slice(0, 10) === "2025-12-01",
      next = s !== null && after(s);
    return {
      id: i + 1,
      time: s,
      before,
      after: next,
      match: before === next && before === (i >= 1 && i <= 3),
    };
  });
}
export type Stage =
  | "dispatch"
  | "processing"
  | "saving"
  | "notifying"
  | "completed"
  | "failed"
  | "retrying";
export function queueFrames(c: Config, submissions = ["Q-042"]) {
  // Each job key owns one file and one notification, including redeliveries.
  const stored = new Set<string>();
  const notified = new Set<string>();

  const list: {
    stage: Stage;
    pages: number;
    attempt: number;
    files: number;
    notifications: number;
  }[] = [];
  let pages = 0,
    saved = false,
    attempt = 1;
  const add = (stage: Stage) =>
    list.push({
      stage,
      pages,
      attempt,
      files: stored.size,
      notifications: notified.size,
    });
  add("dispatch");
  const checkpoint = Math.round((c.pages * 164) / 237);
  for (; attempt <= 3; attempt++) {
    const fail = c.fault === "always" || (c.fault !== "none" && attempt < 3);
    if (attempt > 1) {
      if (!saved && c.recovery === "restart") pages = 0;
      add("retrying");
    }
    if (!saved) {
      const worker = fail && ["worker", "always"].includes(c.fault);
      const until = worker
        ? attempt === 1
          ? Math.round((c.pages * 108) / 237)
          : checkpoint
        : c.pages;
      const start = pages;
      const positions = new Set([
        until,
        ...Array.from({ length: 10 }, (_, i) =>
          Math.round(start + ((until - start) * (i + 1)) / 10),
        ),
      ]);
      if (c.pages === 237) [29, 108, 164, 227].forEach((n) => positions.add(n));
      if (c.pages === 60) positions.add(12);
      if (c.recovery === "item" && attempt > 1 && pages > 0) {
        pages = until;
        add("processing");
      } else
        for (const n of [...positions].sort((a, b) => a - b)) {
          if (n > start && n <= until) {
            pages = n;
            add("processing");
          }
        }
      if (worker) {
        add("failed");
        continue;
      }
      add("saving");
      if (fail && c.fault === "save") {
        add("failed");
        continue;
      }
      for (const job of submissions) if (!stored.has(job)) stored.add(job);
      saved = true;
    }
    add("notifying");
    if (fail && c.fault === "notify") {
      add("failed");
      continue;
    }
    for (const job of submissions)
      if (stored.has(job) && !notified.has(job)) notified.add(job);
    add("completed");
    break;
  }
  return list;
}
export function verifyDelivery(files: number, notifications: number) {
  return files === 1 && notifications === 1;
}
