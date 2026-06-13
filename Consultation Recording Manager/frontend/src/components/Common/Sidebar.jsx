import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Library, 
  FileBarChart, 
  Calendar
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const adminItems = [
    {
      to: '/admin',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      to: '/admin/consultants',
      label: 'Consultants',
      icon: Users,
    },
    {
      to: '/admin/consultations',
      label: 'Consultations',
      icon: Calendar,
    },
    {
      to: '/admin/recordings',
      label: 'Recordings',
      icon: Library,
    },
  ];

  const consultantItems = [
    {
      to: '/',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      to: '/consultations',
      label: 'Consultations',
      icon: Calendar,
    },
    {
      to: '/recordings',
      label: 'Recordings Library',
      icon: Library,
    },
    {
      to: '/analytics',
      label: 'Analytics',
      icon: FileBarChart,
    },
  ];

  const navItems = isAdmin ? adminItems : consultantItems;

  return (
    <aside className="w-64 h-[calc(100vh-4rem)] sticky top-16 left-0 border-r border-slate-200/50 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl transition-colors duration-300 hidden md:block">
      <div className="flex flex-col gap-2 p-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/' || item.to === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-primary text-white shadow-lg shadow-primary/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/60'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          );
        })}
      </div>
    </aside>
  );
};

export default Sidebar;
