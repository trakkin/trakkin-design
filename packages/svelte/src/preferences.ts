type Options<T> = {
  storage: "localStorage" | "sessionStorage";
  base: string;
  name: string;
  valid: (value: unknown) => value is T;
};

export function preference<T>({ storage, base, name, valid }: Options<T>) {
  const key = `dev.trakkin:${encodeURIComponent(base)}:${encodeURIComponent(name)}`;

  function read(): T | undefined {
    try {
      const raw = window[storage].getItem(key);
      if (raw === null) return undefined;
      const value: unknown = JSON.parse(raw);
      return valid(value) ? value : undefined;
    } catch {
      return undefined;
    }
  }

  function write(value: T) {
    try {
      window[storage].setItem(key, JSON.stringify(value));
    } catch {
      // A blocked storage getter can throw before we even get to setItem.
    }
  }

  function subscribe(listener: (value: T | undefined) => void) {
    let area: Storage;
    try {
      area = window[storage];
    } catch {
      return () => {};
    }

    function changed(event: StorageEvent) {
      if (event.storageArea === area && (event.key === key || event.key === null)) listener(read());
    }

    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }

  return { read, write, subscribe };
}
