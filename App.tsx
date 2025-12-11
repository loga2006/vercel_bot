import React, { useState } from 'react';
import Layout from './components/Layout';
import MapView from './components/MapView';
import ReportForm from './components/ReportForm';
import StatsBoard from './components/StatsBoard';
import AssistantChat from './components/AssistantChat';
import { UserRole, Report, WardStats, ReportStatus, IssueCategory, Ward } from './types';
import { MessageSquare, Trophy, Droplets } from 'lucide-react';

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>(UserRole.RESIDENT);
  const [activeTab, setActiveTab] = useState('home');
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  // Mock Data with New Locations
  const [reports, setReports] = useState<Report[]>([
    {
        id: '1',
        category: IssueCategory.CLOGGED_DRAIN,
        description: 'Drain blocked by plastic waste near market entrance.',
        location: { lat: 13.0405, lng: 80.2337, wardName: 'T. Nagar' },
        timestamp: Date.now() - 100000,
        status: ReportStatus.PENDING,
        severity: 'HIGH',
        reporterId: 'user1'
    },
    {
        id: '2',
        category: IssueCategory.WATERLOGGING,
        description: 'Knee deep water after 1 hour rain.',
        location: { lat: 12.9805, lng: 80.2100, wardName: 'Velachery' },
        timestamp: Date.now() - 500000,
        status: ReportStatus.IN_PROGRESS,
        severity: 'CRITICAL',
        reporterId: 'user2'
    },
    {
        id: '3',
        category: IssueCategory.BROKEN_INLET,
        description: 'Stormwater drain gate broken near bus stop.',
        location: { lat: 13.1118, lng: 80.2403, wardName: 'Perambur' },
        timestamp: Date.now() - 800000,
        status: ReportStatus.PENDING,
        severity: 'MEDIUM',
        reporterId: 'user3'
    }
  ]);

  // Updated Ward Stats with new locations
  const [wardStats] = useState<WardStats[]>([
    { name: 'T. Nagar', riskLevel: 'HIGH', activeReports: 12, resolvedReports: 45, drainHealthScore: 65 },
    { name: 'Velachery', riskLevel: 'CRITICAL', activeReports: 24, resolvedReports: 30, drainHealthScore: 40 },
    { name: 'Pallikaranai', riskLevel: 'CRITICAL', activeReports: 18, resolvedReports: 12, drainHealthScore: 35 },
    { name: 'Kodambakkam', riskLevel: 'HIGH', activeReports: 9, resolvedReports: 52, drainHealthScore: 70 },
    { name: 'Perambur', riskLevel: 'MODERATE', activeReports: 5, resolvedReports: 28, drainHealthScore: 78 },
    { name: 'North Chennai', riskLevel: 'HIGH', activeReports: 15, resolvedReports: 20, drainHealthScore: 55 },
    { name: 'Perungudi', riskLevel: 'HIGH', activeReports: 8, resolvedReports: 33, drainHealthScore: 72 },
  ]);

  const [wards, setWards] = useState<Ward[]>([
    { name: 'T. Nagar', lat: 13.0418, lng: 80.2341, radius: 1500, risk: 'HIGH', gateStatus: '⚠️ Partial Blockage' },
    { name: 'Velachery', lat: 12.9800, lng: 80.2184, radius: 2000, risk: 'CRITICAL', gateStatus: '🛑 Closed (High Water)' },
    { name: 'Perambur', lat: 13.1143, lng: 80.2440, radius: 1200, risk: 'MODERATE', gateStatus: '✅ Operational' },
    { name: 'Pallikaranai', lat: 12.9349, lng: 80.2137, radius: 1800, risk: 'CRITICAL', gateStatus: '🛑 Pump Failure' },
    { name: 'Kodambakkam', lat: 13.0520, lng: 80.2240, radius: 1400, risk: 'HIGH', gateStatus: '⚠️ Silt Alert' },
    { name: 'Perungudi', lat: 12.9654, lng: 80.2461, radius: 1800, risk: 'HIGH', gateStatus: '🛠️ Maintenance' },
    { name: 'North Chennai', lat: 13.1137, lng: 80.2954, radius: 2000, risk: 'HIGH', gateStatus: '⚠️ Silt Blockage' },
    { name: 'Adyar', lat: 13.0012, lng: 80.2565, radius: 1200, risk: 'MODERATE', gateStatus: '✅ Operational' },
  ]);

  const [userCredit, setUserCredit] = useState(150);

  const handleToggleGate = (wardName: string) => {
    setWards(prev => prev.map(w => {
      if (w.name === wardName) {
        // Toggle status for demo purposes
        const isOperational = w.gateStatus.includes('Operational');
        return {
          ...w,
          gateStatus: isOperational ? '⚠️ Silt Alert' : '✅ Operational',
          risk: isOperational ? 'HIGH' : 'LOW'
        };
      }
      return w;
    }));
  };

  const handleReportSubmit = (newReportData: Omit<Report, 'id' | 'timestamp' | 'reporterId' | 'status'>) => {
    const newReport: Report = {
        ...newReportData,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        status: ReportStatus.PENDING,
        reporterId: 'current_user'
    };
    setReports(prev => [newReport, ...prev]);
    setActiveTab('home'); // Redirect to map after submission
    setUserCredit(prev => prev + 50); // Award points
  };

  const renderContent = () => {
    // Admin Views
    if (role === UserRole.ADMIN) {
        switch (activeTab) {
            case 'dashboard':
                return <div className="p-6"><StatsBoard wardStats={wardStats} reports={reports} /></div>;
            case 'reports':
                return (
                    <div className="p-6">
                        <h2 className="text-xl font-bold mb-4">All Reports</h2>
                        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                            {reports.map(report => (
                                <div key={report.id} className="p-4 border-b border-slate-100 last:border-0 flex justify-between items-center hover:bg-slate-50">
                                    <div className="flex gap-4">
                                        {report.imageUrl && <img src={report.imageUrl} alt="issue" className="w-16 h-16 rounded object-cover" />}
                                        <div>
                                            <p className="font-bold text-slate-800">{report.category.replace('_', ' ')}</p>
                                            <p className="text-sm text-slate-500">{report.location.wardName} • {new Date(report.timestamp).toLocaleDateString()}</p>
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${report.severity === 'CRITICAL' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                                                {report.severity}
                                            </span>
                                        </div>
                                    </div>
                                    <span className="text-xs font-mono px-3 py-1 bg-slate-100 rounded text-slate-600">{report.status}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            case 'map':
            default:
                return (
                    <MapView 
                        reports={reports} 
                        wards={wards}
                        wardStats={wardStats}
                        onToggleGate={handleToggleGate}
                        onReportClick={(r) => console.log(r)} 
                    />
                );
        }
    }

    // Resident Views
    switch (activeTab) {
        case 'report':
            return <div className="p-6"><ReportForm onSubmit={handleReportSubmit} onCancel={() => setActiveTab('home')} /></div>;
        case 'rewards':
            return (
                <div className="p-6 max-w-lg mx-auto">
                    <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-8 text-white text-center shadow-xl shadow-blue-500/20 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_top_right,_white,_transparent)]"></div>
                        <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-300 drop-shadow-lg" />
                        <h2 className="text-3xl font-bold">{userCredit}</h2>
                        <p className="text-blue-100 font-medium">Flood Credits Earned</p>
                        
                        <div className="mt-8 bg-white/10 rounded-xl p-4 backdrop-blur-sm text-left">
                            <h3 className="font-bold text-sm mb-2 opacity-90">Current Level: Storm Watcher</h3>
                            <div className="w-full h-2 bg-black/20 rounded-full overflow-hidden">
                                <div className="h-full bg-yellow-400 w-[75%]"></div>
                            </div>
                            <p className="text-xs mt-2 opacity-75">50 more points to reach 'Drain Guardian'</p>
                        </div>
                    </div>
                    
                    <div className="mt-6 space-y-4">
                        <h3 className="font-bold text-slate-800">Your Achievements</h3>
                        <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-100">
                            <div className="bg-green-100 p-2 rounded-full"><Droplets className="w-6 h-6 text-green-600" /></div>
                            <div>
                                <p className="font-bold text-slate-800">First Report</p>
                                <p className="text-xs text-slate-500">Reported your first issue</p>
                            </div>
                        </div>
                    </div>
                </div>
            );
        case 'home':
        default:
            return (
                <MapView 
                    reports={reports} 
                    wards={wards}
                    wardStats={wardStats}
                    onToggleGate={handleToggleGate}
                    onReportClick={(r) => console.log(r)} 
                />
            );
    }
  };

  return (
    <Layout 
        currentRole={role} 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        onRoleToggle={() => setRole(r => r === UserRole.ADMIN ? UserRole.RESIDENT : UserRole.ADMIN)}
    >
      {renderContent()}

      {/* Global Chat Button */}
      <button 
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-20 md:bottom-8 right-4 md:right-8 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-xl shadow-blue-600/40 z-40 transition-transform active:scale-95 group"
      >
        <MessageSquare className="w-6 h-6 group-hover:animate-bounce" />
      </button>

      <AssistantChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </Layout>
  );
};

export default App;