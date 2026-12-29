import { createContext, useContext, useEffect, useState } from 'react';

function loadStoredItems(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function createTimelineContext({ storageKey, defaultItems, hookError }) {
  const Context = createContext(null);

  function Provider({ children }) {
    const [items, setItems] = useState(() => loadStoredItems(storageKey) ?? defaultItems);
    const [hasLocalOverride, setHasLocalOverride] = useState(
      () => loadStoredItems(storageKey) !== null
    );

    useEffect(() => {
      if (!hasLocalOverride) {
        localStorage.removeItem(storageKey);
        return;
      }
      try {
        localStorage.setItem(storageKey, JSON.stringify(items));
      } catch {
        // Ignore quota errors
      }
    }, [items, hasLocalOverride]);

    const addItem = (item) => {
      setItems((prev) => [item, ...prev]);
      setHasLocalOverride(true);
    };

    const updateItem = (id, updatedFields) => {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updatedFields } : item))
      );
      setHasLocalOverride(true);
    };

    const deleteItem = (id) => {
      setItems((prev) => prev.filter((item) => item.id !== id));
      setHasLocalOverride(true);
    };

    const resetToRepo = () => {
      localStorage.removeItem(storageKey);
      setItems(defaultItems);
      setHasLocalOverride(false);
    };

    const markSynced = (syncedList) => {
      localStorage.removeItem(storageKey);
      if (Array.isArray(syncedList)) {
        setItems(syncedList);
      }
      setHasLocalOverride(false);
    };

    return (
      <Context.Provider
        value={{
          items,
          hasLocalOverride,
          addItem,
          updateItem,
          deleteItem,
          resetToRepo,
          markSynced,
        }}
      >
        {children}
      </Context.Provider>
    );
  }

  function useTimeline() {
    const ctx = useContext(Context);
    if (!ctx) {
      throw new Error(hookError);
    }
    return ctx;
  }

  return { Provider, useTimeline };
}
