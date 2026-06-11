import { useState, useRef, useEffect } from 'react';
import { useReactFlow } from '@xyflow/react';
import { useAppStore } from '@/store/useAppStore';
import { useApps } from '@/hooks/useApps';
import {
  Search,
  Moon,
  Sun,
  ChevronDown,
  Maximize,
  PanelRight,
  LogOut,
  HelpCircle,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export function TopBar() {
  const selectedAppId = useAppStore((s) => s.selectedAppId);
  const setSelectedApp = useAppStore((s) => s.setSelectedApp);
  const toggleMobilePanel = useAppStore((s) => s.toggleMobilePanel);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const setSelectedNode = useAppStore((s) => s.setSelectedNode);
  
  const { fitView, getNodes } = useReactFlow();
  const { data: apps } = useApps();

  const [isAppDropdownOpen, setIsAppDropdownOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const appDropdownRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (appDropdownRef.current && !appDropdownRef.current.contains(e.target as Node)) {
        setIsAppDropdownOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input/textarea
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      // Cmd+B / Ctrl+B to toggle right panel
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        useAppStore.getState().toggleRightPanel();
      }

      if (e.shiftKey) {
        switch (e.key.toLowerCase()) {
          case 'f':
            e.preventDefault();
            fitView({ padding: 0.2, duration: 800 });
            break;
          case 't':
            e.preventDefault();
            toggleTheme();
            break;
          case 'l':
            e.preventDefault();
            if (window.innerWidth < 768) {
              useAppStore.getState().toggleMobilePanel();
            } else {
              useAppStore.getState().toggleRightPanel();
            }
            break;
          case 'h':
          case '?':
            e.preventDefault();
            setIsHelpOpen(o => !o);
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [fitView, toggleTheme]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    const nodes = getNodes();
    const found = nodes.find(n => 
      String(n.data?.label || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
      String(n.data?.name || '').toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    if (found) {
      setSelectedNode(found.id);
      fitView({ nodes: [{ id: found.id }], duration: 800, maxZoom: 1.5 });
      setIsSearchOpen(false);
      setSearchQuery('');
    } else {
      alert('Node not found!');
    }
  };

  const selectedApp = apps?.find(a => a.id === selectedAppId);

  return (
    <header className="flex items-center justify-between h-12 px-4 bg-white dark:bg-[#111122] border-b border-gray-200 dark:border-white/[0.06] shrink-0 transition-colors duration-200 relative z-50">
      {/* Left side */}
      <div className="flex items-center gap-3">
        {/* Logo */}
        <div className="w-8 h-8 rounded-md flex items-center justify-center transition-colors">
          <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
        </div>

        {/* App name dropdown */}
        <div className="relative" ref={appDropdownRef}>
          <button 
            onClick={() => setIsAppDropdownOpen(!isAppDropdownOpen)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-white/[0.05] border border-gray-200 dark:border-white/[0.08] hover:bg-gray-100 dark:hover:bg-white/[0.08] transition-colors"
          >
            <div className="w-4 h-4 rounded-full bg-emerald-500/20 dark:bg-emerald-500/30 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
            </div>
            <span className="text-xs font-medium text-gray-700 dark:text-white/80 max-w-[80px] sm:max-w-[160px] truncate">
              {selectedApp ? selectedApp.name : 'Select an app'}
            </span>
            <ChevronDown size={12} className="text-gray-400 dark:text-white/40" />
          </button>

          {isAppDropdownOpen && (
            <div className="absolute top-full left-0 mt-1 w-48 bg-white dark:bg-[#1a1a2e] border border-gray-200 dark:border-white/[0.08] rounded-md shadow-lg py-1 z-50">
              {apps?.map(app => (
                <button
                  key={app.id}
                  onClick={() => {
                    setSelectedApp(app.id);
                    setIsAppDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-white/[0.06] transition-colors ${
                    selectedAppId === app.id ? 'bg-gray-50 dark:bg-white/[0.04] text-emerald-600 dark:text-emerald-400' : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {app.name}
                </button>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Right side */}
      <div className="flex items-center gap-1 sm:gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => fitView({ padding: 0.2 })}
          className="h-8 px-2.5 text-gray-500 hover:text-gray-800 hover:bg-gray-100 dark:text-white/40 dark:hover:text-white/70 dark:hover:bg-white/[0.06] hidden sm:flex"
          title="Fit View"
        >
          <Maximize size={14} />
        </Button>

        {/* Mobile panel toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleMobilePanel}
          className="h-8 px-2.5 text-gray-500 hover:text-gray-800 hover:bg-gray-100 dark:text-white/40 dark:hover:text-white/70 dark:hover:bg-white/[0.06] md:hidden"
        >
          <PanelRight size={14} />
        </Button>
        
        {/* Desktop panel toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={useAppStore((s) => s.toggleRightPanel)}
          className="h-8 px-2.5 text-gray-500 hover:text-gray-800 hover:bg-gray-100 dark:text-white/40 dark:hover:text-white/70 dark:hover:bg-white/[0.06] hidden md:flex"
          title="Toggle Right Panel"
        >
          <PanelRight size={14} />
        </Button>

        <div className="hidden sm:flex items-center gap-1" ref={searchRef}>
          <div className="relative flex items-center">
            {isSearchOpen && (
              <form onSubmit={handleSearch} className="absolute right-full mr-2">
                <input
                  type="text"
                  autoFocus
                  placeholder="Search nodes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 w-40 px-2 text-sm bg-gray-50 dark:bg-[#1a1a2e] border border-gray-200 dark:border-white/[0.08] rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-200"
                />
              </form>
            )}
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="h-8 px-2.5 text-gray-500 hover:text-gray-800 hover:bg-gray-100 dark:text-white/40 dark:hover:text-white/70 dark:hover:bg-white/[0.06]"
            >
              <Search size={14} />
            </Button>
          </div>
        </div>

        <div className="w-px h-6 bg-gray-200 dark:bg-white/[0.08] mx-1 transition-colors" />

        <div className="flex items-center gap-1 sm:gap-2 relative">
          <Button variant="ghost" size="icon" className="text-gray-500 dark:text-white/60 hover:text-gray-900 dark:hover:text-white/90 hover:bg-gray-100 dark:hover:bg-white/[0.08]" onClick={() => setIsHelpOpen(true)}>
            <HelpCircle size={18} />
          </Button>
          
          {/* Animated Theme Toggler */}
          <button
            onClick={toggleTheme}
            className="relative flex items-center w-14 h-7 rounded-full bg-gray-100 dark:bg-white/[0.08] border border-gray-200 dark:border-white/[0.06] transition-colors duration-300 ml-1"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {/* Sliding background pill */}
            <div 
              className={`absolute top-0.5 left-1 w-5 h-5 rounded-full bg-white dark:bg-[#2a2a3e] shadow-sm transform transition-transform duration-300 ease-in-out ${
                theme === 'dark' ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
            {/* Icons */}
            <div className="flex w-full justify-between px-1.5 relative z-10 pointer-events-none">
              <div className="w-5 h-5 flex items-center justify-center">
                <Sun size={12} className={`transition-colors duration-300 ${theme === 'dark' ? 'text-gray-400 dark:text-white/40' : 'text-amber-500'}`} />
              </div>
              <div className="w-5 h-5 flex items-center justify-center">
                <Moon size={12} className={`transition-colors duration-300 ${theme === 'dark' ? 'text-blue-400' : 'text-gray-400'}`} />
              </div>
            </div>
          </button>

          <Button variant="ghost" size="icon" className="md:hidden text-gray-500 dark:text-white/60 hover:text-gray-900 dark:hover:text-white/90 hover:bg-gray-100 dark:hover:bg-white/[0.08]" onClick={toggleMobilePanel}>
            <PanelRight size={18} />
          </Button>
        </div>

        {/* Avatar */}
        <div className="relative ml-1" ref={profileRef}>
          <button 
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center hover:opacity-90 transition-opacity"
          >
            <span className="text-[10px] font-semibold text-white">A</span>
          </button>
          
          {isProfileOpen && (
            <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-[#1a1a2e] border border-gray-200 dark:border-white/[0.08] rounded-md shadow-lg py-1 z-50">
              <div className="px-3 py-2 border-b border-gray-200 dark:border-white/[0.08]">
                <div className="text-sm font-medium text-gray-900 dark:text-white/90">Adithyas Acharya</div>
                <div className="text-xs text-gray-500 dark:text-white/50">admin@example.com</div>
              </div>
              <button
                onClick={() => {
                  alert('Logged out (dummy)');
                  setIsProfileOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-white/[0.06] transition-colors mt-1"
              >
                <LogOut size={14} />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Help Modal */}
      {isHelpOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in" onClick={() => setIsHelpOpen(false)}>
          <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 border border-gray-200 dark:border-white/[0.08]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-white/[0.06]">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white/90 flex items-center gap-2">
                <HelpCircle size={18} className="text-blue-500" />
                Keyboard Shortcuts
              </h3>
              <button onClick={() => setIsHelpOpen(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-white/70">
                <X size={20} />
              </button>
            </div>
            <div className="p-4 space-y-3">
              {[
                { keys: ['Shift', 'N'], desc: 'Add new node' },
                { keys: ['Shift', 'L'], desc: 'Toggle applications list' },
                { keys: ['Shift', 'T'], desc: 'Toggle theme' },
                { keys: ['Shift', 'C'], desc: 'Copy selected node' },
                { keys: ['Shift', 'P'], desc: 'Paste node' },
                { keys: ['Shift', 'Z'], desc: 'Undo action' },
                { keys: ['Cmd', 'Shift', 'Z'], desc: 'Redo action' },
                { keys: ['Shift', 'F'], desc: 'Fit canvas to view' },
                { keys: ['Cmd', 'B'], desc: 'Toggle right panel' },
              ].map((sc, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-white/70">{sc.desc}</span>
                  <div className="flex gap-1">
                    {sc.keys.map(k => (
                      <kbd key={k} className="px-2 py-1 bg-gray-100 dark:bg-white/[0.08] border border-gray-200 dark:border-white/[0.1] rounded text-[10px] font-medium tracking-wide text-gray-800 dark:text-white/80 uppercase shadow-sm">{k}</kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 bg-gray-50 dark:bg-white/[0.02] border-t border-gray-200 dark:border-white/[0.06] text-xs text-gray-500 dark:text-white/50 text-center font-medium">
              Press outside or ESC to close
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
