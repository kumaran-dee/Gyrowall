import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { useAuthStore } from '../store/useAuthStore';
import { useProjectSync, LocalProject } from '../hooks/useProjectSync';

export const DashboardPage: React.FC = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { setLayers, updateSettings, setProjectName, setProjectId } = useAppStore();
  const { isAuthenticated } = useAuthStore();
  const { getLocalProjects, deleteProjectLocal } = useProjectSync();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAllProjects = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Load local offline projects
        const localProjects = await getLocalProjects();

        // If authenticated, load cloud projects and merge
        if (isAuthenticated) {
          try {
            const response = await api.get('/projects');
            const cloudProjects = response.data.projects;

            // Merge local and cloud, matching IDs to avoid duplicates
            const merged = [...localProjects];
            cloudProjects.forEach((cp: any) => {
              const matchesLocal = merged.some((lp) => lp.id === cp.id);
              if (!matchesLocal) {
                merged.push({
                  id: cp.id,
                  name: cp.name,
                  settings: cp.settings,
                  layers: cp.layers,
                  updatedAt: cp.updatedAt,
                  synced: true,
                });
              }
            });

            // Sort by updatedAt descending
            merged.sort(
              (a, b) =>
                new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
            );
            setProjects(merged);
          } catch (cloudErr) {
            console.warn('Could not sync with cloud database. Displaying offline projects:', cloudErr);
            setProjects(localProjects);
          }
        } else {
          setProjects(localProjects);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to fetch local projects.');
      } finally {
        setLoading(false);
      }
    };

    fetchAllProjects();
  }, [isAuthenticated, getLocalProjects]);

  const handleLoadProject = (project: any) => {
    setProjectId(project.id);
    setProjectName(project.name);
    setLayers(project.layers);
    updateSettings(project.settings);
    navigate('/editor');
  };

  const handleDeleteProject = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
      await deleteProjectLocal(id);
      setProjects(projects.filter((p) => p.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete project.');
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-6 py-12 space-y-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl text-white">Your Dashboard</h1>
            <p className="text-xs text-slate-400">Manage, edit, and sync your 3D wallpapers.</p>
          </div>
          <Button variant="neon" size="sm" onClick={() => navigate('/editor')}>
            Create New Wallpaper
          </Button>
        </div>

        {loading ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading your creations...</div>
        ) : error ? (
          <div className="py-10 text-center text-sm text-rose-400">{error}</div>
        ) : projects.length === 0 ? (
          <div className="py-20 text-center space-y-4 bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl">
            <svg
              className="w-12 h-12 text-slate-700 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
              />
            </svg>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-slate-300">No saved projects</h3>
              <p className="text-xs text-slate-500">Create your first 3D live wallpaper to get started.</p>
            </div>
            <Button variant="primary" size="sm" onClick={() => navigate('/editor')}>
              Launch Creator
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {projects.map((project) => (
              <GlassCard
                key={project.id}
                onClick={() => handleLoadProject(project)}
                className="cursor-pointer flex flex-col justify-between p-6 bg-slate-950/30 group border border-white/5 hover:border-brand-500/30"
              >
                <div className="space-y-4">
                  {/* Thumbnail / Placeholder */}
                  <div className="aspect-[16/10] w-full rounded-lg bg-slate-900 border border-white/5 relative overflow-hidden flex items-center justify-center">
                    {project.layers?.foreground ? (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <img
                          src={project.layers.background}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover scale-105"
                        />
                        <img
                          src={project.layers.midground}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover scale-110"
                        />
                        <img
                          src={project.layers.foreground}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover scale-115"
                        />
                      </div>
                    ) : (
                      <svg className="w-10 h-10 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                      </svg>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-slate-100 group-hover:text-brand-400 transition-colors">
                        {project.name}
                      </h3>
                      {project.id.startsWith('local_') ? (
                        <span className="text-[9px] bg-slate-900 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full font-mono">
                          Offline Only
                        </span>
                      ) : (
                        <span className="text-[9px] bg-slate-900 border border-green-500/20 text-green-400 px-2 py-0.5 rounded-full font-mono">
                          Synced
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 font-mono">
                      Updated {new Date(project.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end pt-4 mt-4 border-t border-slate-900">
                  <button
                    onClick={(e) => handleDeleteProject(project.id, e)}
                    className="p-2 rounded-lg bg-slate-900 border border-white/5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-all cursor-pointer"
                    title="Delete project"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};
