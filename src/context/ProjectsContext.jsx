import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  projectCategories as defaultCategories,
  projects as defaultProjects,
} from '../data/projects';

const STORAGE_KEY = 'portfolio_custom_projects_v1';

const ProjectsContext = createContext(null);

function loadStoredProjects() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function ProjectsProvider({ children }) {
  const [projects, setProjects] = useState(() => loadStoredProjects() ?? defaultProjects);
  const [hasLocalOverride, setHasLocalOverride] = useState(() => loadStoredProjects() !== null);

  useEffect(() => {
    if (!hasLocalOverride) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // Ignore quota errors
    }
  }, [projects, hasLocalOverride]);

  const categories = useMemo(() => {
    const map = new Map(defaultCategories.map((c) => [c.id, c.label]));
    projects.forEach((p) => {
      if (p.category && !map.has(p.category)) {
        map.set(p.category, p.categoryLabel || p.category);
      }
    });
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [projects]);

  const addProject = (newProject) => {
    setProjects((prev) => [newProject, ...prev]);
    setHasLocalOverride(true);
  };

  const updateProject = (id, updatedFields) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updatedFields } : p))
    );
    setHasLocalOverride(true);
  };

  const deleteProject = (id) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setHasLocalOverride(true);
  };

  const resetToRepoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProjects(defaultProjects);
    setHasLocalOverride(false);
  };

  const markSyncedWithRepo = (syncedList) => {
    localStorage.removeItem(STORAGE_KEY);
    if (Array.isArray(syncedList)) {
      setProjects(syncedList);
    }
    setHasLocalOverride(false);
  };

  const value = {
    projects,
    categories,
    hasLocalOverride,
    addProject,
    updateProject,
    deleteProject,
    resetToRepoData,
    markSyncedWithRepo,
  };

  return <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>;
}

export function useProjects() {
  const ctx = useContext(ProjectsContext);
  if (!ctx) {
    throw new Error('useProjects must be used within ProjectsProvider');
  }
  return ctx;
}
