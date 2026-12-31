interface SettingOptions<Value extends string> {
  /** Attribute on the html element that the styles read. */
  attribute: string;
  values: readonly [Value, Value];
  /** Script source that gives the value before the reader has chosen one. */
  initialValue: string;
  /** Value for a page that is loaded in a frame to be copied. */
  frameValue?: Value;
}

/** A two-way reader setting. It is kept in the browser and on the html element. */
export function createSetting<Value extends string>(options: SettingOptions<Value>) {
  const { attribute, values, initialValue, frameValue } = options;
  const [firstValue, secondValue] = values;
  const storageKey = `sus-check-${attribute}`;
  const listeners = new Set<() => void>();
  const readerValue = `localStorage.getItem('${storageKey}') ?? ${initialValue}`;
  const startValue = frameValue
    ? `self !== top ? '${frameValue}' : (${readerValue})`
    : readerValue;

  function get(): Value {
    const value = document.documentElement.getAttribute(`data-${attribute}`);
    return value === secondValue ? secondValue : firstValue;
  }

  return {
    initial: firstValue,
    get,

    toggle(): void {
      const value = get() === firstValue ? secondValue : firstValue;
      document.documentElement.setAttribute(`data-${attribute}`, value);
      window.localStorage.setItem(storageKey, value);
      listeners.forEach((listener) => listener());
    },

    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    /** Runs before the first paint, so the page never shows the wrong setting. */
    script: `document.documentElement.setAttribute('data-${attribute}', ${startValue});`,
  };
}

export type Setting = ReturnType<typeof createSetting<string>>;
