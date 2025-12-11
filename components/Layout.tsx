import React from 'react';
import { UserRole } from '../types';
import { LayoutDashboard, Map as MapIcon, PlusCircle, Award, User as UserIcon, LogOut, Menu, X } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentRole: UserRole;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onRoleToggle: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentRole, activeTab, onTabChange, onRoleToggle }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const residentTabs = [
    { id: 'home', label: 'Map View', icon: MapIcon },
    { id: 'report', label: 'Report Issue', icon: PlusCircle },
    { id: 'rewards', label: 'Flood Credits', icon: Award },
    { id: 'profile', label: 'My Profile', icon: UserIcon },
  ];

  const adminTabs = [
    { id: 'dashboard', label: 'Ward Dashboard', icon: LayoutDashboard },
    { id: 'map', label: 'Live Map', icon: MapIcon },
    { id: 'reports', label: 'All Reports', icon: PlusCircle },
    { id: 'settings', label: 'Settings', icon: UserIcon },
  ];

  const tabs = currentRole === UserRole.ADMIN ? adminTabs : residentTabs;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900">
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex w-64 flex-col bg-slate-900 text-white shadow-xl z-[1001]">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-blue-500 p-2 rounded-lg">
            <MapIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">FloodOps</h1>
            <p className="text-xs text-slate-400">Chennai Edition</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={onRoleToggle}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md transition-colors"
          >
            Switch to {currentRole === UserRole.ADMIN ? 'Resident' : 'Admin'}
          </button>
        </div>
      </aside>

      {/* Mobile Header & Content */}
      <div className="flex-1 flex flex-col h-full relative">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-[1002]">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-md">
              <MapIcon className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-slate-800">FloodOps</span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-600">
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </header>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="absolute top-[60px] left-0 right-0 bg-white border-b border-slate-200 shadow-xl z-[1001] p-4 md:hidden animate-in slide-in-from-top-2">
            <div className="space-y-2">
              <button
                onClick={onRoleToggle}
                className="w-full text-left px-4 py-3 bg-slate-100 rounded-lg text-sm font-semibold text-slate-700"
              >
                Switch Role ({currentRole})
              </button>
              {/* Note: Main navigation handles via bottom bar on mobile usually, but adding logout here */}
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden relative">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <div className="md:hidden bg-white border-t border-slate-200 pb-safe z-[1002] relative">
          <div className="flex justify-around items-center">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex flex-col items-center justify-center py-3 px-2 w-full transition-colors ${
                  activeTab === tab.id ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <tab.icon className={`w-6 h-6 ${activeTab === tab.id ? 'fill-current' : ''}`} strokeWidth={activeTab === tab.id ? 2 : 1.5} />
                <span className="text-[10px] font-medium mt-1">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Layout;