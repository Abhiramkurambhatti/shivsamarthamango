// Some browser privacy settings deny even reading the window storage property.
export function resilientStorage(area: "localStorage" | "sessionStorage") {
  const memory = new Map<string, string>();
  let unavailable = false;
  return {
    getItem(key: string) {
      if (!unavailable) {
        try { return window[area].getItem(key); } catch { unavailable = true; }
      }
      return memory.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      memory.set(key, value);
      if (!unavailable) {
        try { window[area].setItem(key, value); } catch { unavailable = true; }
      }
    },
    removeItem(key: string) {
      memory.delete(key);
      if (!unavailable) {
        try { window[area].removeItem(key); } catch { unavailable = true; }
      }
    },
  };
}

export const preferences = resilientStorage("localStorage");
export const session = resilientStorage("sessionStorage");
