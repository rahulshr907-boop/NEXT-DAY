import React, { useState, useEffect } from 'react';
import { TopBar } from './components/TopBar';
import { UserSelection } from './components/UserSelection';
import { RegistrationForm } from './components/RegistrationForm';
import { Vault } from './components/Vault';
import { BillingInsight } from './components/BillingInsight';
import { User } from './types';
import { Diamond, RefreshCw } from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [showSyncNotification, setShowSyncNotification] = useState(false);

  // Synchronization Logic
  useEffect(() => {
    // 1. Listen for BroadcastChannel messages (same browser, different tabs)
    const channel = new BroadcastChannel('luxe_vault_sync');
    
    channel.onmessage = (event) => {
      console.log('Received sync event:', event.data);
      handleRemoteUpdate();
    };

    // 2. Listen for Storage events (fallback for some contexts)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key && e.key.startsWith('luxe_vault')) {
        handleRemoteUpdate();
      }
    };
    window.addEventListener('storage', handleStorageChange);

    return () => {
      channel.close();
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const handleRemoteUpdate = () => {
    setRefreshTrigger(prev => prev + 1);
    setShowSyncNotification(true);
    setTimeout(() => setShowSyncNotification(false), 3000);
  };

  const handleEntrySaved = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col">
      <TopBar 
        title="LuxeVault" 
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
      />

      {/* Sync Notification Toast */}
      {showSyncNotification && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-stone-900 text-gold-400 px-4 py-2 rounded-full shadow-lg z-[100] flex items-center gap-2 text-sm font-medium animate-fade-in-down border border-gold-500/30">
          <RefreshCw size={16} className="animate-spin" />
          Data synced from shared session
        </div>
      )}

      <main className="flex-grow container mx-auto px-4 py-6 max-w-6xl relative">
        
        {/* Intro / Welcome State */}
        {!currentUser ? (
          <div className="flex flex-col items-center justify-center py-20 animate-fade-in-up">
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-gold-200 text-center max-w-lg w-full">
              <div className="w-16 h-16 bg-gold-50 text-gold-600 rounded-full flex items-center justify-center mx-auto mb-4">
                 <Diamond size={32} />
              </div>
              <h2 className="text-3xl font-serif font-bold text-stone-900 mb-2">Welcome to LuxeVault</h2>
              <p className="text-stone-500 mb-8">Please select a user profile to access the secure vault and registration system.</p>
              
              <UserSelection 
                currentUser={null} 
                onSelectUser={setCurrentUser} 
              />
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in">
             {/* User Context Header */}
             <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2 text-stone-500 text-sm">
                   <span>Logged in as:</span>
                   <span className="font-bold text-stone-800 bg-white px-2 py-1 rounded border border-stone-200">{currentUser.name}</span>
                </div>
                <button 
                  onClick={() => setCurrentUser(null)}
                  className="text-xs text-red-500 hover:underline"
                >
                  Logout
                </button>
             </div>

             <div className="grid grid-cols-1 gap-6">
                <RegistrationForm 
                  currentUser={currentUser} 
                  onEntrySaved={handleEntrySaved} 
                />
                
                <Vault refreshTrigger={refreshTrigger} />
             </div>
          </div>
        )}
      </main>

      {/* Floating Billing Widget (Visible when logged in) */}
      {currentUser && <BillingInsight refreshTrigger={refreshTrigger} />}

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in-down {
          from { opacity: 0; transform: translate(-50%, -10px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out;
        }
        .animate-fade-in-down {
          animation: fade-in-down 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;