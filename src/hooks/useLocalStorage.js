import { useCallback, useRef, useState } from "react";

// Pure helper: reads and validates a value from localStorage without mutating it.
// Returning both { value, error } keeps React StrictMode double-renders safe.
function readFromStorage(key, initialValue, validate) {
  let raw;

  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return {
      value: initialValue,
      error:
        "Browser storage is unavailable. Changes will work now, but won't be saved after refresh.",
    };
  }

  if (raw === null) {
    return { value: initialValue, error: null };
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      value: initialValue,
      error:
        "Saved data was corrupted and could not be loaded. Starting fresh.",
    };
  }

  if (validate && !validate(parsed)) {
    return {
      value: initialValue,
      error:
        "Saved data had an unexpected format and could not be loaded. Starting fresh.",
    };
  }

  return { value: parsed, error: null };
}

/**
 * Custom hook that works like useState, but also persists changes to localStorage.
 * Safely handles unavailable storage, corrupted JSON, and invalid data shapes.
 */
export function useLocalStorage(key, initialValue, validate) {
  const [loadedState] = useState(() =>
    readFromStorage(key, initialValue, validate)
  );
  const [value, setValue] = useState(loadedState.value);
  const [error, setError] = useState(loadedState.error);

  // Keeps the latest value available for functional updates like setTasks(prev => ...).
  const valueRef = useRef(value);

  const setStoredValue = useCallback(
    (nextValueOrUpdater) => {
      const nextValue =
        typeof nextValueOrUpdater === "function"
          ? nextValueOrUpdater(valueRef.current)
          : nextValueOrUpdater;

      valueRef.current = nextValue;
      setValue(nextValue);

      try {
        window.localStorage.setItem(key, JSON.stringify(nextValue));
        setError(null);
      } catch {
        setError(
          "Could not save changes to browser storage. Changes may be lost after refresh."
        );
      }
    },
    [key]
  );

  const clearError = useCallback(() => setError(null), []);

  return [value, setStoredValue, error, clearError];
}
