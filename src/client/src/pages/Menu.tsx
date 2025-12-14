import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const Menu = () => {
  const { signOut, user } = useAuth();
  
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="absolute top-4 right-4 text-right">
        <p className="text-sm text-gray-600 mb-1">{user?.email}</p>
        <button onClick={() => signOut()} className="text-sm text-red-500 hover:underline">Sign Out</button>
      </div>
      
      <h1 className="text-4xl font-bold mb-12 text-gray-800">StashCheck</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
         <Link to="/stash" className="p-12 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all flex flex-col items-center group transform hover:-translate-y-1">
            <div className="text-7xl mb-6 group-hover:scale-110 transition-transform">🔖</div>
            <h2 className="text-3xl font-semibold text-gray-900 mb-2">Stash</h2>
            <p className="text-gray-500 text-center text-lg">Save, summarize, and tag your favorite links.</p>
         </Link>
         
         <Link to="/chefmate" className="p-12 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all flex flex-col items-center group transform hover:-translate-y-1">
            <div className="text-7xl mb-6 group-hover:scale-110 transition-transform">👨‍🍳</div>
            <h2 className="text-3xl font-semibold text-gray-900 mb-2">Chefmate</h2>
            <p className="text-gray-500 text-center text-lg">Turn meal ideas into organized shopping lists.</p>
         </Link>
      </div>
    </div>
  );
};
