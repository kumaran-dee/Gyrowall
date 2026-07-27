import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import {
  exportProjectJSON,
  exportLiveWallpaperPackage,
  downloadLayerImage,
} from '../../services/exportService';
import { api } from '../../services/api';

export const ExportPanel: React.FC = () => {
  const { projectName, settings, layers, projectId, setProjectId } = useAppStore();
  const { isAuthenticated } = useAuthStore();
  const [cloudSaving, setCloudSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const handleCloudSave = async () => {
    if (!isAuthenticated) {
      setSaveStatus('Please log in to save projects to the cloud');
      setTimeout(() => setSaveStatus(null), 3000);
      return;
    }

    setCloudSaving(true);
    setSaveStatus('Saving to cloud...');

    try {
      if (projectId) {
        // Update existing project
        await api.put(`/projects/${projectId}`, {
          name: projectName,
          settings,
          layers,
        });
        setSaveStatus('Project saved successfully!');
      } else {
        // Create new project
        const response = await api.post('/projects', {
          name: projectName,
          settings,
          layers,
        });
        setProjectId(response.data.project.id);
        setSaveStatus('Project created and saved!');
      }
    } catch (err: any) {
      console.error(err);
      setSaveStatus(err.response?.data?.error || 'Failed to save project');
    } finally {
      setCloudSaving(false);
      setTimeout(() => setSaveStatus(null), 3000);
    }
  };

  const hasLayers = layers.foreground && layers.midground && layers.background;

  return (
    <GlassCard className="p-6 space-y-6">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-slate-200">Export & Share</h3>
        <p className="text-xs text-slate-500">
          Save your creation or download as a standalone interactive wallpaper.
        </p>
      </div>

      <div className="space-y-3">
        {/* Standalone Live Wallpaper */}
        <Button
          variant="neon"
          className="w-full flex items-center justify-between"
          disabled={!hasLayers}
          onClick={() => exportLiveWallpaperPackage(projectName, settings, layers)}
        >
          <span className="flex items-center gap-2">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            <span>Live Wallpaper Package</span>
          </span>
          <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full font-normal">
            HTML + JS
          </span>
        </Button>

        {/* Save to Cloud */}
        <Button
          variant="primary"
          className="w-full flex items-center justify-center gap-2"
          disabled={!hasLayers}
          isLoading={cloudSaving}
          onClick={handleCloudSave}
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
            />
          </svg>
          <span>{projectId ? 'Update Cloud Project' : 'Save to Cloud'}</span>
        </Button>

        {saveStatus && (
          <div className="text-center text-xs font-medium text-brand-400 animate-pulse">
            {saveStatus}
          </div>
        )}

        <div className="h-px bg-slate-800/80 my-4" />

        {/* Advanced download buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="secondary"
            size="sm"
            className="text-xs"
            onClick={() => exportProjectJSON(projectName, settings, layers)}
          >
            Export JSON
          </Button>

          <Button
            variant="secondary"
            size="sm"
            className="text-xs"
            disabled={!hasLayers}
            onClick={() => {
              if (layers.foreground) downloadLayerImage(layers.foreground, 'foreground');
              if (layers.midground) downloadLayerImage(layers.midground, 'midground');
              if (layers.background) downloadLayerImage(layers.background, 'background');
            }}
          >
            Save Layers
          </Button>
        </div>
      </div>
    </GlassCard>
  );
};
