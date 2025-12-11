import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { WardStats, Report } from '../types';

interface StatsBoardProps {
  wardStats: WardStats[];
  reports: Report[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const StatsBoard: React.FC<StatsBoardProps> = ({ wardStats, reports }) => {
  
  const statusData = [
    { name: 'Pending', value: reports.filter(r => r.status === 'PENDING').length },
    { name: 'In Progress', value: reports.filter(r => r.status === 'IN_PROGRESS').length },
    { name: 'Resolved', value: reports.filter(r => r.status === 'RESOLVED').length },
  ];

  return (
    <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* KPI Cards */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <p className="text-slate-500 text-sm font-medium">Total Active Reports</p>
                <h3 className="text-3xl font-bold text-slate-800 mt-2">
                    {reports.filter(r => r.status !== 'RESOLVED').length}
                </h3>
                <div className="mt-2 text-xs text-red-500 font-medium flex items-center gap-1">
                    <span>+12%</span>
                    <span className="text-slate-400">from yesterday</span>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <p className="text-slate-500 text-sm font-medium">Critical Areas</p>
                <h3 className="text-3xl font-bold text-slate-800 mt-2">
                    {wardStats.filter(w => w.riskLevel === 'HIGH').length}
                </h3>
                <div className="mt-2 text-xs text-orange-500 font-medium">
                    Action Required in T. Nagar
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <p className="text-slate-500 text-sm font-medium">Resolution Rate</p>
                <h3 className="text-3xl font-bold text-slate-800 mt-2">84%</h3>
                <div className="mt-2 text-xs text-green-500 font-medium">
                    Top performer: Ward 112
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Charts */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-80">
                <h4 className="text-lg font-bold text-slate-800 mb-4">Issues by Ward</h4>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={wardStats}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                        <Tooltip 
                            cursor={{fill: '#f1f5f9'}} 
                            contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                        />
                        <Bar dataKey="activeReports" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={32} />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-80 flex flex-col">
                <h4 className="text-lg font-bold text-slate-800 mb-4">Report Status</h4>
                <div className="flex-1 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={statusData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {statusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-4 mt-2">
                    {statusData.map((entry, index) => (
                        <div key={index} className="flex items-center gap-2 text-xs text-slate-600">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                            <span>{entry.name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
  );
};

export default StatsBoard;
