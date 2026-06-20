'use client';

import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { onAuthChange, signOut } from '@/app/lib/auth';
import LoginPage from '@/app/components/LoginPage';
import CompanyTracker from '@/app/components/CompanyTracker';
import ComparisonTable from '@/app/components/ComparisonTable';

type TabType = 'add' | 'compare';

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('add');

  useEffect(() => {
    const unsubscribe = onAuthChange((authUser) => {
      setUser(authUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    if (confirm('ログアウトしますか？')) {
      try {
        await signOut();
      } catch (error) {
        console.error('Sign out error:', error);
      }
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: '#f5f5f5'
      }}>
        <p style={{ color: '#999' }}>読み込み中...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      {/* Header */}
      <header style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #ddd',
        padding: '16px 20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h1 style={{ margin: '0', color: '#333', fontSize: '24px' }}>
            🎯 転職オファー管理ツール
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <span style={{ color: '#666', fontSize: '14px' }}>
              {user.displayName || user.email}
            </span>
            <button
              onClick={handleSignOut}
              style={{
                padding: '8px 16px',
                backgroundColor: '#ff6b6b',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              ログアウト
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
        {/* Tabs */}
        <div style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '20px',
          borderBottom: '1px solid #ddd'
        }}>
          <button
            onClick={() => setActiveTab('add')}
            style={{
              padding: '12px 20px',
              backgroundColor: activeTab === 'add' ? '#4285f4' : 'transparent',
              color: activeTab === 'add' ? 'white' : '#666',
              border: 'none',
              borderBottom: activeTab === 'add' ? '3px solid #4285f4' : 'none',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: activeTab === 'add' ? 'bold' : 'normal'
            }}
          >
            📝 企業情報管理
          </button>
          <button
            onClick={() => setActiveTab('compare')}
            style={{
              padding: '12px 20px',
              backgroundColor: activeTab === 'compare' ? '#4285f4' : 'transparent',
              color: activeTab === 'compare' ? 'white' : '#666',
              border: 'none',
              borderBottom: activeTab === 'compare' ? '3px solid #4285f4' : 'none',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: activeTab === 'compare' ? 'bold' : 'normal'
            }}
          >
            📈 企業比較
          </button>
        </div>

        {/* Tab Content */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          {activeTab === 'add' && <CompanyTracker user={user} />}
          {activeTab === 'compare' && <ComparisonTable user={user} />}
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        marginTop: '40px',
        padding: '20px',
        backgroundColor: '#f5f5f5',
        textAlign: 'center',
        color: '#999',
        fontSize: '12px',
        borderTop: '1px solid #ddd'
      }}>
        <p>© 2026 転職オファー管理ツール | スマートな意思決定をサポート</p>
      </footer>
    </div>
  );
}
