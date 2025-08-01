import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut } from 'lucide-react';

function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white shadow-sm border-b p-4">
      <div className="max-w-4xl mx-auto flex justify-between items-center">
        <h1 className="text-xl font-bold">Todo App</h1>
        <div className="flex items-center space-x-4">
          <span className="text-gray-600">Hello, {user?.username || user?.email}</span>
          <button
            onClick={logout}
            className="flex items-center space-x-1 text-red-600 hover:text-red-800"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
