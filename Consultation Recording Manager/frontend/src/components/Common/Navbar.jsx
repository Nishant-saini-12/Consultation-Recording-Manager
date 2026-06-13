import React from 'react';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import { LogOut, Shield } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 w-full glass border-b border-slate-200/50 dark:border-slate-800/50 transition-colors duration-300">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Consultation Manager
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <ThemeToggle />
          
          <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-800" />
          
          {user && (
            <div className="flex items-center gap-3">
              <div className="flex flex-col text-right hidden sm:flex">
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{user.name}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 capitalize flex items-center justify-end gap-1">
                  {user.role === 'admin' ? (
                    <>
                      <Shield className="w-3 h-3 text-cyan-500 animate-pulse" />
                      <span className="text-cyan-500 font-medium">Admin</span>
                    </>
                  ) : (
                    'Consultant'
                  )}
                </span>
              </div>
              
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 text-primary border border-primary/20 font-bold text-lg capitalize">
                {user.name.charAt(0)}
              </div>
              
              <button
                onClick={logout}
                className="p-2 rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all duration-200"
                title="Log Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
