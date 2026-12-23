export const base56 = import.meta.env.BASE_URL + "e56/";
export const param = (name: string) =>
  new URLSearchParams(location.search).get(name);
export function remember56(values: Record<string, string>, hash?: string) {
  const url = new URL(location.href);
  for (const [k, v] of Object.entries(values)) url.searchParams.set(k, v);
  if (hash) url.hash = hash;
  history.replaceState(history.state, "", url);
  window.dispatchEvent(new Event("case-pane"));
}
