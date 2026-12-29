import { createContext, useContext, useEffect, useState } from 'react';
import { educationList as defaultEducation } from '../data/education';

const STORAGE_KEY = 'portfolio_custom_education_v1';

const EducationContext = createContext(null);

function loadStoredEducation() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function EducationProvider({ children }) {
  const [educationList, setEducationList] = useState(
    () => loadStoredEducation() ?? defaultEducation
  );
  const [hasLocalEduOverride, setHasLocalEduOverride] = useState(
    () => loadStoredEducation() !== null
  );

  useEffect(() => {
    if (!hasLocalEduOverride) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(educationList));
    } catch {
      // Ignore quota errors
    }
  }, [educationList, hasLocalEduOverride]);

  const addEducation = (item) => {
    setEducationList((prev) => [item, ...prev]);
    setHasLocalEduOverride(true);
  };

  const updateEducation = (id, updatedFields) => {
    setEducationList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updatedFields } : item))
    );
    setHasLocalEduOverride(true);
  };

  const deleteEducation = (id) => {
    setEducationList((prev) => prev.filter((item) => item.id !== id));
    setHasLocalEduOverride(true);
  };

  const resetEducationToRepo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setEducationList(defaultEducation);
    setHasLocalEduOverride(false);
  };

  const markEducationSynced = (syncedList) => {
    localStorage.removeItem(STORAGE_KEY);
    if (Array.isArray(syncedList)) {
      setEducationList(syncedList);
    }
    setHasLocalEduOverride(false);
  };

  return (
    <EducationContext.Provider
      value={{
        educationList,
        hasLocalEduOverride,
        addEducation,
        updateEducation,
        deleteEducation,
        resetEducationToRepo,
        markEducationSynced,
      }}
    >
      {children}
    </EducationContext.Provider>
  );
}

export function useEducation() {
  const ctx = useContext(EducationContext);
  if (!ctx) {
    throw new Error('useEducation must be used within EducationProvider');
  }
  return ctx;
}
