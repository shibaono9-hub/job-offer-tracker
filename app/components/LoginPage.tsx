'use client';

import { signInWithGoogle } from '@/app/lib/auth';
import { useState } from 'react';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Sign in failed:', error);
      alert('ログインに失敗しました');
    }
    setLoading(false);
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#f5f5f5'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        textAlign: 'center',
        maxWidth: '400px'
      }}>
        <h1 style={{ marginBottom: '20px', color: '#333', fontSize: '28px' }}>
          🎯 転職オファー管理ツール
        </h1>
        <p style={{ marginBottom: '30px', color: '#666', fontSize: '14px', lineHeight: '1.6' }}>
          複数の内定企業を効率的に比較・管理。<br />
          あなたの転職活動をサポートします。
        </p>
        <button
          onClick={handleSignIn}
          disabled={loading}
          style={{
            padding: '12px 24px',
            backgroundColor: '#4285f4',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
            width: '100%'
          }}
        >
          {loading ? 'ログイン中...' : 'Google でログイン'}
        </button>
      </div>
    </div>
  );
}
