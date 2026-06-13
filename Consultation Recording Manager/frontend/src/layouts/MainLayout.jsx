import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import Navbar from '../components/Common/Navbar';
import Sidebar from '../components/Common/Sidebar';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, Library, ShieldAlert } from 'lucide-react';

const MainLayout = () => {
  const { isAdmin } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Navbar />
      
      <div className="flex flex-1 relative">
        <Sidebar />
        
        <main className="flex-1 p-4 md:p-8 overflow-y-auto h-[calc(100vh-4rem)] pb-20 md:pb-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-t border-slate-200/50 dark:border-slate-800/50 flex justify-around py-3 px-4 shadow-lg">
        {isAdmin ? (
          <>
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-primary' : 'text-slate-500 dark:text-slate-400'
                }`
              }
            >
              <LayoutDashboard className="w-5 h-5" />
              Dashboard
            </NavLink>
            <NavLink
              to="/admin/consultants"
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-primary' : 'text-slate-500 dark:text-slate-400'
                }`
              }
            >
              <Users className="w-5 h-5" />
              Consultants
            </NavLink>
            <NavLink
              to="/admin/consultations"
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-primary' : 'text-slate-500 dark:text-slate-400'
                }`
              }
            >
              <Users className="w-5 h-5" />
              Consultations
            </NavLink>
          </>
        ) : (
          <>
            <NavLink
              to="/"
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-primary' : 'text-slate-500 dark:text-slate-400'
                }`
              }
            >
              <LayoutDashboard className="w-5 h-5" />
              Dashboard
            </NavLink>
            <NavLink
              to="/consultations"
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-primary' : 'text-slate-500 dark:text-slate-400'
                }`
              }
            >
              <Users className="w-5 h-5" />
              Consultations
            </NavLink>
            <NavLink
              to="/recordings"
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-primary' : 'text-slate-500 dark:text-slate-400'
                }`
              }
            >
              <Library className="w-5 h-5" />
              Library
            </NavLink>
          </>
        )}
      </nav>
    </div>
  );
};

export default MainLayout;
