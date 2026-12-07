import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { DashboardPage } from './components/pages/DashboardPage';
import { ActivityFeedPage } from './components/pages/ActivityFeedPage';
import { AnalyticsPage } from './components/pages/AnalyticsPage';
import { ConnectionsPage } from './components/pages/ConnectionsPage';
import { ClipsPage } from './components/pages/ClipsPage';
import { CustomPageView } from './components/pages/CustomPageView';
import { JobsPage } from './components/pages/JobsPage';
import { DigestPage } from './components/pages/DigestPage';
import { SettingsPage } from './components/pages/SettingsPage';
import { StitchPreviewPage } from './components/pages/StitchPreviewPage';
import { ExtensionSimulator } from './components/extension/ExtensionSimulator';
import { ManualAddClipModal } from './components/modals/ManualAddClipModal';
import { CreatePageModal } from './components/modals/CreatePageModal';
import { AuthModal } from './components/modals/AuthModal';
import { MusicRadarModal } from './components/modals/MusicRadarModal';
import { BulkImportModal } from './components/modals/BulkImportModal';

import { 
  DestinationConfig, 
  ClipItem, 
  JobCard, 
  ConnectionSyncLog, 
  CustomPageConfig 
} from './types';
import { 
  getStoredDestinations, 
  saveStoredDestinations, 
  getStoredClips, 
  saveStoredClips, 
  getStoredJobs, 
  saveStoredJobs, 
  getStoredLogs, 
  saveStoredLogs, 
  getStoredCustomPages,
  saveStoredCustomPages 
} from './lib/storage';
import { 
  createClipBackend, 
  fetchDestinationsBackend,
  fetchDestinationLogsBackend,
  createDestinationLogBackend,
  fetchCustomPagesBackend,
  createCustomPageBackend,
  deleteCustomPageBackend,
  convertBackendPageToConfig,
  fetchClipsBackend,
  fetchClipsDashboardBackend,
  fetchCurrentUserBackend,
  queueClipExportBackend,
  type BackendDashboardData
} from './lib/api';
import { INITIAL_DIGEST } from './data/mockData';
import { CheckCircle, Zap, X } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>(() => {
    const [hashPath, hashQuery = ''] = window.location.hash.replace(/^#\/?/, '').split('?');
    const hash = hashPath.toLowerCase();
    const hashParams = new URLSearchParams(hashQuery);
    const searchParams = new URLSearchParams(window.location.search);
    const hasOAuthResult = ['oauth_success', 'oauth_error'].some(
      key => hashParams.has(key) || searchParams.has(key)
    );
    if (hash === 'feed') return 'feed';
    if (hash === 'clips') return 'clips';
    if (hash === 'settings') return 'settings';
    if (hash === 'analytics') return 'analytics';
    if (hash === 'connections' || hasOAuthResult) return 'connections';
    return 'dashboard';
  });

  const [authInitialMode, setAuthInitialMode] = useState<'SIGNIN' | 'SIGNUP'>(() => {
    if (typeof window === 'undefined') return 'SIGNIN';
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    const search = window.location.search.toLowerCase();
    return (path.includes('/signup') || path.includes('/register') || hash.includes('signup') || hash.includes('register') || search.includes('auth=signup') || search.includes('auth=register'))
      ? 'SIGNUP'
      : 'SIGNIN';
  });

  const [showAuthModal, setShowAuthModal] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    const search = window.location.search.toLowerCase();
    return (
      path.includes('/login') || path.includes('/signin') || path.includes('/signup') || path.includes('/register') ||
      hash.includes('login') || hash.includes('signin') || hash.includes('signup') || hash.includes('register') ||
      search.includes('auth=login') || search.includes('auth=signin') || search.includes('auth=signup') || search.includes('auth=register')
    );
  });

  // Handle URL auth triggers on popstate / hashchange
  useEffect(() => {
    const checkAuthInUrl = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      const search = window.location.search.toLowerCase();
      
      const isSignup = path.includes('/signup') || path.includes('/register') || hash.includes('signup') || hash.includes('register') || search.includes('auth=signup') || search.includes('auth=register');
      const isLogin = path.includes('/login') || path.includes('/signin') || hash.includes('login') || hash.includes('signin') || search.includes('auth=login') || search.includes('auth=signin');

      if (isSignup) {
        setAuthInitialMode('SIGNUP');
        setShowAuthModal(true);
        if (search.includes('plan=pro') || hash.includes('plan=pro')) {
          setToastMessage('Yazem Pro plan details will be available when finalized.');
        }
      } else if (isLogin) {
        setAuthInitialMode('SIGNIN');
        setShowAuthModal(true);
      }
    };

    window.addEventListener('hashchange', checkAuthInUrl);
    window.addEventListener('popstate', checkAuthInUrl);
    return () => {
      window.removeEventListener('hashchange', checkAuthInUrl);
      window.removeEventListener('popstate', checkAuthInUrl);
    };
  }, []);

  // Keep window.location.hash in sync with activeTab
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (hash.startsWith('login') || hash.startsWith('signup')) return;
      if (hash && hash !== activeTab) {
        setActiveTab(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [activeTab]);

  useEffect(() => {
    const currentHash = window.location.hash.replace('#', '').toLowerCase();
    if (currentHash.startsWith('login') || currentHash.startsWith('signup')) {
      return;
    }
    if (window.location.hash && activeTab && activeTab !== currentHash) {
      window.history.replaceState(null, '', `#${activeTab}`);
    }
  }, [activeTab]);
  const [theme, setTheme] = useState<'terminal' | 'dark' | 'light'>(() => {
    // Migration: ensure new Yazem default is light mode
    if (!localStorage.getItem('yazem_theme_migrated')) {
      localStorage.setItem('yazem_theme_migrated', 'true');
      localStorage.setItem('clipper_theme', 'light');
      localStorage.setItem('yazem_theme', 'light');
      return 'light';
    }
    const saved = localStorage.getItem('yazem_theme') || localStorage.getItem('clipper_theme');
    return (saved === 'light' || saved === 'dark' || saved === 'terminal') ? saved : 'light';
  });

  // Keep html class in sync with theme
  useEffect(() => {
    if (theme === 'dark' || theme === 'terminal') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('clipper_theme', theme);
    localStorage.setItem('yazem_theme', theme);
  }, [theme]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExtensionOpen, setIsExtensionOpen] = useState(true);
  const [showManualModal, setShowManualModal] = useState(false);
  const [showCreatePageModal, setShowCreatePageModal] = useState(false);
  const [createPageParent, setCreatePageParent] = useState<CustomPageConfig | null>(null);
  const [showMusicRadarModal, setShowMusicRadarModal] = useState(false);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ id?: string | number; name: string; email: string } | null>(null);
  const [workspaceLoadedFor, setWorkspaceLoadedFor] = useState<string | null>(null);
  const [selectedPageForNewClip, setSelectedPageForNewClip] = useState<string | undefined>(undefined);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<BackendDashboardData | null>(null);

  // Private workspace state is hydrated only after the stored session is verified.
  const [destinations, setDestinations] = useState<DestinationConfig[]>([]);
  const [clips, setClips] = useState<ClipItem[]>([]);
  const [jobs, setJobs] = useState<JobCard[]>([]);
  const [logs, setLogs] = useState<ConnectionSyncLog[]>([]);
  const [customPages, setCustomPages] = useState<CustomPageConfig[]>([]);

  useEffect(() => {
    let cancelled = false;
    const storedToken = localStorage.getItem('clipper_access_token');

    if (!storedToken) {
      localStorage.removeItem('clipper_user');
      return;
    }

    fetchCurrentUserBackend().then(user => {
      if (cancelled) return;
      if (!user?.id || !user?.email) {
        localStorage.removeItem('clipper_access_token');
        localStorage.removeItem('clipper_refresh_token');
        localStorage.removeItem('clipper_user');
        setCurrentUser(null);
        return;
      }
      localStorage.setItem('clipper_user', JSON.stringify(user));
      setCurrentUser(user);
    });

    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setWorkspaceLoadedFor(null);
      setDestinations([]);
      setClips([]);
      setJobs([]);
      setLogs([]);
      setCustomPages([]);
      setDashboardData(null);
      return;
    }

    const accountKey = String(currentUser.id ?? currentUser.email.toLowerCase());
    let cancelled = false;
    setWorkspaceLoadedFor(null);
    const cachedClips = getStoredClips(accountKey);
    setDestinations(getStoredDestinations(accountKey));
    setClips(cachedClips);
    setJobs(getStoredJobs(accountKey));
    setLogs(getStoredLogs(accountKey));
    setCustomPages(getStoredCustomPages(accountKey));

    async function loadBackendData() {
      try {
        const [backendDestResult, backendClips, backendPages, backendDashboard, backendLogsResult] = await Promise.all([
          fetchDestinationsBackend(),
          fetchClipsBackend(),
          fetchCustomPagesBackend(),
          fetchClipsDashboardBackend(),
          fetchDestinationLogsBackend(),
        ]);
        if (cancelled) return;

        const backendDestList = Array.isArray(backendDestResult)
          ? backendDestResult
          : (backendDestResult && Array.isArray((backendDestResult as any).data) ? (backendDestResult as any).data : null);

        if (backendDashboard) setDashboardData(backendDashboard);
        if (Array.isArray(backendClips)) setClips(backendClips);

        if (backendDestList) {
          const defaultBackend = backendDestList.find((b: any) => b.is_default);
          setDestinations(prev => prev.map(localDest => {
            const match = backendDestList.find((b: any) =>
              b.id === localDest.id || b.provider === localDest.type ||
              (b.name && b.name.toLowerCase() === localDest.name.toLowerCase())
            );
            if (!match || !match.is_active) {
              return { ...localDest, connected: false, isDefault: false, status: 'disconnected', itemsSyncedCount: 0 };
            }
            const clipsForCount = Array.isArray(backendClips) ? backendClips : cachedClips;
            const syncedCount = clipsForCount.filter((clip: ClipItem) =>
              Array.isArray(clip.syncedTo) && clip.syncedTo.includes(match.provider)
            ).length;
            return {
              ...localDest,
              id: match.id,
              connected: true,
              isDefault: defaultBackend ? match.id === defaultBackend.id : Boolean(match.is_default),
              status: 'active',
              itemsSyncedCount: syncedCount,
              targetResourceName: match.config?.target_resource_name || localDest.targetResourceName,
            };
          }));
        }

        if (Array.isArray(backendPages)) {
          setCustomPages(backendPages.map(convertBackendPageToConfig));
        }
        if (backendLogsResult && Array.isArray(backendLogsResult.data)) {
          setLogs(backendLogsResult.data);
        }
      } catch (error) {
        console.error('Could not load the Yazem workspace:', error);
      } finally {
        if (!cancelled) setWorkspaceLoadedFor(accountKey);
      }
    }

    loadBackendData();
    return () => { cancelled = true; };
  }, [currentUser?.id, currentUser?.email]);

  const storageAccountKey = currentUser
    ? String(currentUser.id ?? currentUser.email.toLowerCase())
    : null;

  useEffect(() => {
    if (!storageAccountKey || workspaceLoadedFor !== storageAccountKey) return;
    saveStoredDestinations(destinations, storageAccountKey);
    saveStoredClips(clips, storageAccountKey);
    saveStoredJobs(jobs, storageAccountKey);
    saveStoredLogs(logs, storageAccountKey);
    saveStoredCustomPages(customPages, storageAccountKey);
  }, [storageAccountKey, workspaceLoadedFor, destinations, clips, jobs, logs, customPages]);

  // Sync html class for theme mode
  useEffect(() => {
    localStorage.setItem('clipper_theme', theme);
    if (theme === 'dark' || theme === 'terminal') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Toast Helper
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Force Refresh Sync Action
  const handleRefreshSync = () => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    setIsRefreshing(true);
    Promise.all([
      fetchClipsBackend(),
      fetchDestinationsBackend(),
      fetchCustomPagesBackend(),
      fetchClipsDashboardBackend(),
      fetchDestinationLogsBackend(),
    ]).then(([backendClips, backendDestResult, , backendDashboard, backendLogsResult]) => {
      if (backendClips && Array.isArray(backendClips)) {
        setClips(backendClips);
      }
      if (backendDashboard) {
        setDashboardData(backendDashboard);
      }
      if (backendLogsResult && Array.isArray(backendLogsResult.data)) {
        setLogs(backendLogsResult.data);
      }
      const backendDestList = Array.isArray(backendDestResult)
        ? backendDestResult
        : (backendDestResult && Array.isArray((backendDestResult as any).data) ? (backendDestResult as any).data : null);

      if (backendDestList && Array.isArray(backendDestList)) {
        const defaultBackend = backendDestList.find((b: any) => b.is_default);
        setDestinations(prev => {
          return prev.map(localDest => {
            if (localDest.id === 'dest_save_vault' || localDest.type === 'custom_db') {
              const match = backendDestList.find((b: any) => b.provider === 'custom_db' || b.id === localDest.id);
              const isConnected = Boolean(match && match.is_active);
              return {
                ...localDest,
                connected: isConnected,
                status: isConnected ? 'active' : 'disconnected',
                isDefault: match ? Boolean(match.is_default) : false,
                itemsSyncedCount: (backendClips || clips).length,
              };
            }
            const match = backendDestList.find((b: any) => b.id === localDest.id || b.provider === localDest.type || b.name.toLowerCase() === localDest.name.toLowerCase());
            if (match && match.is_active) {
              const isThisDefault = defaultBackend ? match.id === defaultBackend.id : match.is_default;
              return {
                ...localDest,
                id: match.id,
                isDefault: Boolean(isThisDefault),
                connected: true,
                status: 'active',
                itemsSyncedCount: (backendClips || clips).filter(c => Array.isArray(c.syncedTo) && c.syncedTo.includes(match.provider)).length,
                targetResourceName: match.config?.target_resource_name || localDest.targetResourceName
              };
            }
            return {
              ...localDest,
              isDefault: false,
              connected: false,
              status: 'disconnected',
              itemsSyncedCount: 0,
            };
          });
        });
      }
      if (Array.isArray(backendClips)) {
        triggerToast('Yazem vault refreshed.');
      } else {
        triggerToast('Could not refresh from the server. Your current view is unchanged.');
      }
    }).catch(() => {
      triggerToast('Could not refresh from the server. Please try again.');
    }).finally(() => {
      setTimeout(() => {
        setIsRefreshing(false);
      }, 600);
    });
  };


  // Save to the backend before presenting a cloud clip as saved.
  const handleAddClipManual = async (newClip: ClipItem): Promise<boolean> => {
    if (newClip.storageMode === 'local') {
      setClips(prev => [newClip, ...prev]);
      triggerToast('Saved in this browser only.');
      return true;
    }

    const backendClip = await createClipBackend({
      url: newClip.url,
      selected_text: newClip.selectedText,
      custom_page_id: newClip.pageId,
      is_privacy_mode: false,
    });
    if (!backendClip?.id) {
      triggerToast('Could not save this clip to your Yazem account. Please try again.');
      return false;
    }

    const savedClip: ClipItem = {
      ...newClip,
      id: String(backendClip.id),
      syncedTo: backendClip.export_status === 'done' && backendClip.destination_provider && backendClip.destination_provider !== 'custom_db'
        ? [backendClip.destination_provider]
        : [],
      exportStatus: backendClip.export_status,
      exportError: backendClip.export_error || undefined,
    };
    setClips(prev => [savedClip, ...prev]);
    triggerToast('Saved to your Yazem account.');
    return true;
  };

  const handleOpenCreatePage = (parent?: CustomPageConfig | null) => {
    setCreatePageParent(parent || null);
    setShowCreatePageModal(true);
  };

  // Handle Create Custom Page (supports top-level and nested sub-pages)
  const handleCreateCustomPage = async (newPage: CustomPageConfig): Promise<boolean> => {
    const backendRes = await createCustomPageBackend({
      name: newPage.name,
      slug: newPage.slug,
      icon_name: newPage.iconName,
      color: newPage.color,
      bg_color: newPage.bgColor,
      description: newPage.description,
      content_types: newPage.contentTypes,
      ai_goal_prompt: newPage.aiGoalPrompt,
      is_system_default: newPage.isSystemDefault,
      parent_id: newPage.parentId || null,
    });

    if (!backendRes?.id) {
      triggerToast(`Could not create ${newPage.name}. Please try again.`);
      return false;
    }

    const savedPage = { ...newPage, id: String(backendRes.id) };
    setCustomPages(prev => [...prev, savedPage]);
    setActiveTab(savedPage.id);
    triggerToast(newPage.parentId ? `Created nested sub-page: ${newPage.name}` : `Created custom page: ${newPage.name}`);
    return true;
  };

  // Handle Delete Custom Page
  const handleDeleteCustomPage = async (pageId: string): Promise<boolean> => {
    const deleted = await deleteCustomPageBackend(pageId);
    if (!deleted) {
      triggerToast('Could not delete this custom page. Please try again.');
      return false;
    }

    setCustomPages(prev => prev.filter(p => p.id !== pageId));
    setActiveTab('dashboard');
    triggerToast('Deleted custom page.');
    return true;
  };


  // Queue a real export and report it as pending until the backend confirms completion.
  const handleSendToDestination = async (clip: ClipItem, destType: string): Promise<boolean> => {
    const targetDest = destinations.find(d => d.type === destType && d.connected && d.status === 'active');
    if (!targetDest) {
      triggerToast(`Connect ${destType.replace(/_/g, ' ')} before exporting this clip.`);
      return false;
    }

    try {
      const queued = await queueClipExportBackend(clip.id, targetDest.id);
      setClips(prev => prev.map(item => item.id === clip.id
        ? {
            ...item,
            exportStatus: 'pending',
            exportError: undefined,
            syncedTo: (item.syncedTo || []).filter(provider => provider !== targetDest.type),
          }
        : item));
      const pendingLog: ConnectionSyncLog = {
        id: `log_${Date.now()}`,
        destinationId: targetDest.id,
        destinationName: targetDest.name,
        clipTitle: clip.title,
        status: 'pending',
        timestamp: new Date().toISOString(),
        durationMs: 0,
        payloadSize: 'Queued',
        details: queued.message || `Export queued for ${targetDest.name}.`,
      };
      setLogs(prev => [pendingLog, ...prev]);
      createDestinationLogBackend({
        destinationId: targetDest.id,
        destinationName: targetDest.name,
        clipId: clip.id,
        clipTitle: clip.title,
        status: 'pending',
        durationMs: 0,
        payloadSize: 'Queued',
        details: pendingLog.details,
      }).then(persisted => {
        if (persisted?.id) setLogs(prev => prev.map(log => log.id === pendingLog.id ? persisted : log));
      }).catch(error => console.warn('Could not persist queued export log:', error));

      triggerToast(queued.message || `Export queued for ${targetDest.name}; it is not marked synced until confirmed.`);
      return true;
    } catch (error) {
      triggerToast(error instanceof Error ? error.message : 'Could not queue this export.');
      return false;
    }
  };

  const handleOpenAddClipForPage = (pageId?: string) => {
    setSelectedPageForNewClip(pageId);
    setShowManualModal(true);
  };

  const activeConnectionsCount = destinations.filter(d => d.connected && d.status === 'active').length;
  // Auth Handlers
  const handleAuthSuccess = (userData: any, tokens: { access: string; refresh: string }) => {
    setClips([]);
    setDestinations([]);
    setJobs([]);
    setLogs([]);
    setCustomPages([]);
    setDashboardData(null);
    setWorkspaceLoadedFor(null);
    localStorage.setItem('clipper_user', JSON.stringify(userData));
    if (tokens.access) localStorage.setItem('clipper_access_token', tokens.access);
    if (tokens.refresh) localStorage.setItem('clipper_refresh_token', tokens.refresh);
    setCurrentUser(userData);
    triggerToast(`Welcome, ${userData.name || userData.email}!`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setWorkspaceLoadedFor(null);
    localStorage.removeItem('clipper_user');
    localStorage.removeItem('clipper_access_token');
    localStorage.removeItem('clipper_refresh_token');
    setDestinations([]);
    setClips([]);
    setJobs([]);
    setLogs([]);
    setCustomPages([]);
    setDashboardData(null);
    triggerToast('Logged out successfully.');
  };

  // Navigation Helper

  // Determine if activeTab is a custom page
  const currentCustomPage = customPages.find(p => p.id === activeTab);

  return (
    <div className={`min-h-screen flex font-sans antialiased selection:bg-amber-500 selection:text-black transition-colors duration-200 ${
      theme === 'light' ? 'bg-slate-100 text-slate-900' : 'bg-[#000000] text-[#EDEDED]'
    }`}>
      {/* Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeConnectionsCount={activeConnectionsCount}
        totalClipsCount={clips.length}
        customPages={customPages}
        onOpenCreatePageModal={() => handleOpenCreatePage(null)}
        onOpenCreateSubPage={(parent) => handleOpenCreatePage(parent)}
        toggleExtensionWidget={() => setIsExtensionOpen(!isExtensionOpen)}
        isExtensionOpen={isExtensionOpen}
        collapsed={sidebarCollapsed}
        theme={theme}
        currentUser={currentUser}
        onOpenAuthModal={() => setShowAuthModal(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 ${sidebarCollapsed ? 'shell-offset-collapsed' : 'shell-offset'} ${
        theme === 'light' ? 'bg-slate-100' : 'bg-[#000000]'
      }`}>
        <Header
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          destinations={destinations}
          onQuickAddClip={() => handleOpenAddClipForPage()}
          onOpenBulkImport={() => setShowBulkImportModal(true)}
          onOpenMusicRadar={() => setShowMusicRadarModal(true)}
          onOpenCreatePageModal={() => handleOpenCreatePage(null)}
          onRefreshSync={handleRefreshSync}
          isRefreshing={isRefreshing}
          theme={theme}
          setTheme={setTheme}
          currentUser={currentUser}
          onOpenAuthModal={() => setShowAuthModal(true)}
          onLogout={handleLogout}
          onToggleSidebar={() => setSidebarCollapsed((v) => !v)}
          sidebarCollapsed={sidebarCollapsed}
          logs={logs}
          clips={clips}
        />

        <main className={`flex-1 overflow-y-auto w-full pt-[64px] ${
          theme === 'light' ? 'bg-slate-100' : 'bg-[#000000]'
        }`}>
          {activeTab === 'dashboard' && (
            <DashboardPage
              clips={clips}
              setClips={setClips}
              destinations={destinations}
              setDestinations={setDestinations}
              jobs={jobs}
              logs={logs}
              setActiveTab={setActiveTab}
              onOpenManualAddModal={() => handleOpenAddClipForPage()}
              onRefreshSync={handleRefreshSync}
              isRefreshing={isRefreshing}
              toggleExtensionWidget={() => setIsExtensionOpen(!isExtensionOpen)}
              theme={theme}
              currentUser={currentUser}
              dashboardData={dashboardData}
              customPages={customPages}
              onSendToDestination={handleSendToDestination}
            />
          )}

          {activeTab === 'feed' && (
            <ActivityFeedPage
              clips={clips}
              setClips={setClips}
              destinations={destinations}
              setDestinations={setDestinations}
              jobs={jobs}
              logs={logs}
              setActiveTab={setActiveTab}
              onOpenManualAddModal={() => handleOpenAddClipForPage()}
              onRefreshSync={handleRefreshSync}
              isRefreshing={isRefreshing}
              theme={theme}
              searchQuery={searchQuery}
              onSendToDestination={handleSendToDestination}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsPage
              clips={clips}
              destinations={destinations}
              theme={theme}
              setTheme={setTheme}
            />
          )}

          {activeTab === 'connections' && (
            <ConnectionsPage
              destinations={destinations}
              setDestinations={setDestinations}
              logs={logs}
              setLogs={setLogs}
              theme={theme}
            />
          )}

          {activeTab === 'clips' && (
            <ClipsPage
              clips={clips}
              setClips={setClips}
              destinations={destinations}
              customPages={customPages}
              searchQuery={searchQuery}
              onOpenManualAddModal={() => handleOpenAddClipForPage()}
              onSendToDestination={handleSendToDestination}
              accountKey={storageAccountKey}
              theme={theme}
            />
          )}

          {currentCustomPage && (
            <CustomPageView
              page={currentCustomPage}
              clips={clips}
              setClips={setClips}
              destinations={destinations}
              customPages={customPages}
              setActiveTab={setActiveTab}
              onOpenAddClip={handleOpenAddClipForPage}
              onDeletePage={handleDeleteCustomPage}
              onOpenCreatePageModal={() => handleOpenCreatePage(null)}
              onOpenCreateSubPage={(parent) => handleOpenCreatePage(parent)}
              onSendToDestination={handleSendToDestination}
              theme={theme}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage
              key={storageAccountKey || 'anonymous'}
              destinations={destinations}
              setDestinations={setDestinations}
              accountKey={storageAccountKey}
              theme={theme}
            />
          )}

          {activeTab === 'stitch' && (
            <StitchPreviewPage
              clips={clips}
              destinations={destinations}
              logs={logs}
              jobs={jobs}
              theme={theme}
            />
          )}
        </main>
      </div>

      {/* Non-persistent browser extension preview */}
      <ExtensionSimulator
        isOpen={isExtensionOpen}
        onClose={() => setIsExtensionOpen(false)}
        destinations={destinations}
      />

      {/* Manual Save Clip Modal */}
      <ManualAddClipModal
        isOpen={showManualModal}
        onClose={() => setShowManualModal(false)}
        destinations={destinations}
        customPages={customPages}
        initialPageId={selectedPageForNewClip}
        onAddClip={handleAddClipManual}
      />

      {/* Create Custom Page Modal */}
      <CreatePageModal
        isOpen={showCreatePageModal}
        onClose={() => {
          setShowCreatePageModal(false);
          setCreatePageParent(null);
        }}
        onCreatePage={handleCreateCustomPage}
        parentPage={createPageParent}
        customPages={customPages}
      />

      {/* User Auth Modal (Sign In / Register / OTP) */}
      <AuthModal
        isOpen={showAuthModal}
        initialMode={authInitialMode}
        theme={theme}
        onClose={(reason) => {
          setShowAuthModal(false);
          const authRoutePattern = /(^|\/)(login|signin|signup|register)(\/|$)/i;
          const authQuery = new URLSearchParams(window.location.search).get('auth')?.toLowerCase();
          const isAuthEntryRoute =
            authRoutePattern.test(window.location.pathname) ||
            authRoutePattern.test(window.location.hash) ||
            ['login', 'signin', 'signup', 'register'].includes(authQuery ?? '');

          if (!isAuthEntryRoute) return;
          if (reason === 'dismiss') {
            window.location.replace(import.meta.env.VITE_LANDING_PAGE_URL?.trim() || '/');
          } else {
            window.history.replaceState(null, '', '/app');
          }
        }}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* Music Radar & Song Identifier Modal */}
      <MusicRadarModal
        isOpen={showMusicRadarModal}
        onClose={() => setShowMusicRadarModal(false)}
      />

      {/* Bulk Import Bookmarks Modal (connected to live Django backend) */}
      <BulkImportModal
        isOpen={showBulkImportModal}
        onClose={() => setShowBulkImportModal(false)}
        onImportComplete={() => {
          handleRefreshSync();
          triggerToast('Bulk import completed! Vault refreshed with newly imported bookmarks.');
        }}
        onOpenAuthModal={() => {
          setShowBulkImportModal(false);
          setShowAuthModal(true);
        }}
        currentUser={currentUser}
        theme={theme}
      />

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#080808] text-stone-200 border border-amber-500/40 px-4 py-3 rounded-sm shadow-2xl flex items-center gap-3 text-xs font-mono animate-fadeIn">
          <CheckCircle className="w-4 h-4 text-amber-500 shrink-0" />
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-stone-500 hover:text-white ml-2">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
