import { Preferences } from '@capacitor/preferences';
import { useAuthStore } from '../store/useAuthStore';
import { api } from '../services/api';

export interface LocalProject {
  id: string;
  name: string;
  settings: any;
  layers: any;
  originalImageUrl?: string | null;
  updatedAt: string;
  synced: boolean;
}

export const useProjectSync = () => {
  const { isAuthenticated } = useAuthStore();

  const getLocalProjects = async (): Promise<LocalProject[]> => {
    const { value } = await Preferences.get({ key: 'gw_local_projects' });
    if (!value) return [];
    try {
      return JSON.parse(value);
    } catch {
      return [];
    }
  };

  const saveProjectLocal = async (
    name: string,
    settings: any,
    layers: any,
    projectId?: string | null
  ): Promise<LocalProject> => {
    const id = projectId || `local_${Date.now()}`;
    const localProjects = await getLocalProjects();

    const existingIndex = localProjects.findIndex((p) => p.id === id);

    const updatedProject: LocalProject = {
      id,
      name,
      settings,
      layers,
      updatedAt: new Date().toISOString(),
      synced: false,
    };

    if (existingIndex > -1) {
      localProjects[existingIndex] = updatedProject;
    } else {
      localProjects.unshift(updatedProject);
    }

    await Preferences.set({
      key: 'gw_local_projects',
      value: JSON.stringify(localProjects),
    });

    // Proactively attempt cloud sync in background if logged in
    if (isAuthenticated) {
      syncProjectToCloud(updatedProject).catch((err) =>
        console.warn('Background cloud sync failed (will retry later):', err)
      );
    }

    return updatedProject;
  };

  const deleteProjectLocal = async (id: string) => {
    const localProjects = await getLocalProjects();
    const filtered = localProjects.filter((p) => p.id !== id);
    await Preferences.set({
      key: 'gw_local_projects',
      value: JSON.stringify(filtered),
    });

    if (isAuthenticated && !id.startsWith('local_')) {
      try {
        await api.delete(`/projects/${id}`);
      } catch (err) {
        console.warn('Failed to delete cloud project during sync:', err);
      }
    }
  };

  const syncProjectToCloud = async (project: LocalProject): Promise<string | null> => {
    try {
      if (project.id.startsWith('local_')) {
        // Create new project on cloud
        const response = await api.post('/projects', {
          name: project.name,
          settings: project.settings,
          layers: project.layers,
        });
        
        // Update local reference to use the server-generated id
        const localProjects = await getLocalProjects();
        const existingIndex = localProjects.findIndex((p) => p.id === project.id);
        if (existingIndex > -1) {
          localProjects[existingIndex] = {
            ...localProjects[existingIndex],
            id: response.data.project.id,
            synced: true,
          };
          await Preferences.set({
            key: 'gw_local_projects',
            value: JSON.stringify(localProjects),
          });
        }
        return response.data.project.id;
      } else {
        // Update existing project on cloud
        await api.put(`/projects/${project.id}`, {
          name: project.name,
          settings: project.settings,
          layers: project.layers,
        });

        const localProjects = await getLocalProjects();
        const existingIndex = localProjects.findIndex((p) => p.id === project.id);
        if (existingIndex > -1) {
          localProjects[existingIndex].synced = true;
          await Preferences.set({
            key: 'gw_local_projects',
            value: JSON.stringify(localProjects),
          });
        }
        return project.id;
      }
    } catch (err) {
      console.warn(`Sync failed for project ${project.id}:`, err);
      return null;
    }
  };

  const syncAllLocalToCloud = async () => {
    if (!isAuthenticated) return;
    const localProjects = await getLocalProjects();
    const unsynced = localProjects.filter((p) => !p.synced);

    for (const project of unsynced) {
      await syncProjectToCloud(project);
    }
  };

  return {
    getLocalProjects,
    saveProjectLocal,
    deleteProjectLocal,
    syncAllLocalToCloud,
  };
};
