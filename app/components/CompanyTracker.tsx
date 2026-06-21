'use client';

import { useState, useEffect } from 'react';
import { db } from '@/app/lib/firebase';
import { ref, push, set, remove, onValue } from 'firebase/database';
import { User } from 'firebase/auth';

interface Company {
  id: string;
  name: string;
  category: '本命' | '準本命' | '練習枠';
  stage: 'カジュアル面談' | '1次面接' | '最終面接' | '内定';
  salary: number;
  workStyle: string;
  industry: string;
  notes: string;
  createdAt: number;
}

export default function CompanyTracker({ user }: { user: User }) {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [newCompany, setNewCompany] = useState({
    name: '',
    category: '本命' as const,
    stage: 'カジュアル面談' as const,
    salary: 650,
    workStyle: '',
    industry: '',
    notes: ''
  });
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const companiesRef = ref(db, `users/${user.uid}/companies`);
    const unsubscribe = onValue(companiesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const companiesList = Object.entries(data).map(([id, company]: [string, any]) => ({
          id,
          ...company
        }));
        setCompanies(companiesList);
      } else {
        setCompanies([]);
      }
    });

    return () => unsubscribe();
  }, [user.uid]);

  const addCompany = async () => {
    if (!newCompany.name.trim()) {
      alert('企業名を入力してください');
      return;
    }

    try {
      const companiesRef = ref(db, `users/${user.uid}/companies`);
      const newRef = push(companiesRef);
      await set(newRef, {
        ...newCompany,
        createdAt: Date.now()
      });

      setNewCompany({
        name: '',
        category: '本命',
        stage: 'カジュアル面談',
        salary: 650,
        workStyle: '',
        industry: '',
        notes: ''
      });
    } catch (error) {
      console.error('Error adding company:', error);
      alert('企業の追加に失敗しました');
    }
  };

  const deleteCompany = async (id: string) => {
    if (confirm('この企業を削除してもよろしいですか？')) {
      try {
        await remove(ref(db, `users/${user.uid}/companies/${id}`));
      } catch (error) {
        console.error('Error deleting company:', error);
      }
    }
  };

  const openEditModal = (company: Company) => {
    setEditingCompany(company);
    setIsModalOpen(true);
  };

  const closeEditModal = () => {
    setEditingCompany(null);
    setIsModalOpen(false);
  };

  const saveEditCompany = async () => {
    if (!editingCompany || !editingCompany.name.trim()) {
      alert('企業名を入力してください');
      return;
    }

    try {
      await set(ref(db, `users/${user.uid}/companies/${editingCompany.id}`), {
        name: editingCompany.name,
        category: editingCompany.category,
        stage: editingCompany.stage,
        salary: editingCompany.salary,
        workStyle: editingCompany.workStyle,
        industry: editingCompany.industry,
        notes: editingCompany.notes,
        createdAt: editingCompany.createdAt
      });
      closeEditModal();
    } catch (error) {
      console.error('Error updating company:', error);
      alert('企業情報の更新に失敗しました');
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case '本命':
        return '#ffebee';
      case '準本命':
        return '#fff3e0';
      case '練習枠':
        return '#e3f2fd';
      default:
        return '#f5f5f5';
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ marginBottom: '20px', color: '#333' }}>📝 企業情報を追加</h2>
      <div style={{
        backgroundColor: '#f9f9f9',
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '30px',
        border: '1px solid #e0e0e0'
      }}>
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>企業名 *</label>
          <input
            type="text"
            value={newCompany.name}
            onChange={(e) => setNewCompany({ ...newCompany, name: e.target.value })}
            placeholder="例：LayerX、エクサウィザーズ"
            style={{
              width: '100%',
              padding: '10px',
              marginTop: '4px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
              boxSizing: 'border-box'
            }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>カテゴリ *</label>
            <select
              value={newCompany.category}
              onChange={(e) => setNewCompany({ ...newCompany, category: e.target.value as any })}
              style={{
                width: '100%',
                padding: '10px',
                marginTop: '4px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            >
              <option>本命</option>
              <option>準本命</option>
              <option>練習枠</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>選考ステージ *</label>
            <select
              value={newCompany.stage}
              onChange={(e) => setNewCompany({ ...newCompany, stage: e.target.value as any })}
              style={{
                width: '100%',
                padding: '10px',
                marginTop: '4px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            >
              <option>カジュアル面談</option>
              <option>1次面接</option>
              <option>最終面接</option>
              <option>内定</option>
            </select>
          </div>
        </div>

        <div style={{ marginBottom: '12px', marginTop: '12px' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>年収（万円）</label>
          <input
            type="number"
            value={newCompany.salary}
            onChange={(e) => setNewCompany({ ...newCompany, salary: Number(e.target.value) })}
            style={{
              width: '100%',
              padding: '10px',
              marginTop: '4px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
              boxSizing: 'border-box'
            }}
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>営業スタイル</label>
          <input
            type="text"
            value={newCompany.workStyle}
            onChange={(e) => setNewCompany({ ...newCompany, workStyle: e.target.value })}
            placeholder="インバウンド中心 / アウトバウンド中心 など"
            style={{
              width: '100%',
              padding: '10px',
              marginTop: '4px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
              boxSizing: 'border-box'
            }}
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>業界</label>
          <input
            type="text"
            value={newCompany.industry}
            onChange={(e) => setNewCompany({ ...newCompany, industry: e.target.value })}
            placeholder="SaaS / AI / キーエンス型 など"
            style={{
              width: '100%',
              padding: '10px',
              marginTop: '4px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
              boxSizing: 'border-box'
            }}
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>メモ</label>
          <textarea
            value={newCompany.notes}
            onChange={(e) => setNewCompany({ ...newCompany, notes: e.target.value })}
            placeholder="カジュアル面談での印象、気になった点など"
            style={{
              width: '100%',
              padding: '10px',
              marginTop: '4px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
              minHeight: '80px',
              boxSizing: 'border-box'
            }}
          />
        </div>

        <button
          onClick={addCompany}
          style={{
            padding: '12px 24px',
            backgroundColor: '#4285f4',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: 'bold'
          }}
        >
          + 企業を追加
        </button>
      </div>

      <h2 style={{ marginBottom: '20px', color: '#333' }}>📊 企業一覧</h2>
      {companies.length === 0 ? (
        <p style={{ color: '#999', textAlign: 'center', padding: '40px' }}>企業をまだ追加していません</p>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '16px'
        }}>
          {companies.map((company) => (
            <div
              key={company.id}
              style={{
                backgroundColor: getCategoryColor(company.category),
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '16px'
              }}
            >
              <h3 style={{ margin: '0 0 12px 0', color: '#333' }}>{company.name}</h3>
              <div style={{ fontSize: '13px', color: '#666', lineHeight: '1.8', marginBottom: '12px' }}>
                <p style={{ margin: '4px 0' }}>📌 <strong>{company.category}</strong></p>
                <p style={{ margin: '4px 0' }}>📍 {company.stage}</p>
                <p style={{ margin: '4px 0' }}>💰 {company.salary}万円</p>
                {company.workStyle && <p style={{ margin: '4px 0' }}>📊 {company.workStyle}</p>}
                {company.industry && <p style={{ margin: '4px 0' }}>🏢 {company.industry}</p>}
              </div>
              {company.notes && (
                <p style={{ fontSize: '12px', color: '#888', margin: '12px 0', padding: '8px', backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: '4px' }}>
                  📝 {company.notes}
                </p>
              )}
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <button
                  onClick={() => openEditModal(company)}
                  style={{
                    padding: '8px 12px',
                    backgroundColor: '#4285f4',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    flex: 1
                  }}
                >
                  ✏️ 編集
                </button>
                <button
                  onClick={() => deleteCompany(company.id)}
                  style={{
                    padding: '8px 12px',
                    backgroundColor: '#ff6b6b',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    flex: 1
                  }}
                >
                  🗑️ 削除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 編集モーダル */}
      {isModalOpen && editingCompany && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '24px',
            width: '90%',
            maxWidth: '500px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ margin: '0 0 20px 0', color: '#333' }}>企業情報を編集</h3>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>企業名 *</label>
              <input
                type="text"
                value={editingCompany.name}
                onChange={(e) => setEditingCompany({ ...editingCompany, name: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px',
                  marginTop: '4px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>カテゴリ</label>
                <select
                  value={editingCompany.category}
                  onChange={(e) => setEditingCompany({ ...editingCompany, category: e.target.value as any })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    marginTop: '4px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                >
                  <option>本命</option>
                  <option>準本命</option>
                  <option>練習枠</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>選考ステージ</label>
                <select
                  value={editingCompany.stage}
                  onChange={(e) => setEditingCompany({ ...editingCompany, stage: e.target.value as any })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    marginTop: '4px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                >
                  <option>カジュアル面談</option>
                  <option>1次面接</option>
                  <option>最終面接</option>
                  <option>内定</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>年収（万円）</label>
              <input
                type="number"
                value={editingCompany.salary}
                onChange={(e) => setEditingCompany({ ...editingCompany, salary: Number(e.target.value) })}
                style={{
                  width: '100%',
                  padding: '10px',
                  marginTop: '4px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>営業スタイル</label>
              <input
                type="text"
                value={editingCompany.workStyle}
                onChange={(e) => setEditingCompany({ ...editingCompany, workStyle: e.target.value })}
                placeholder="インバウンド中心 / アウトバウンド中心 など"
                style={{
                  width: '100%',
                  padding: '10px',
                  marginTop: '4px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>業界</label>
              <input
                type="text"
                value={editingCompany.industry}
                onChange={(e) => setEditingCompany({ ...editingCompany, industry: e.target.value })}
                placeholder="SaaS / AI / キーエンス型 など"
                style={{
                  width: '100%',
                  padding: '10px',
                  marginTop: '4px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>メモ</label>
              <textarea
                value={editingCompany.notes}
                onChange={(e) => setEditingCompany({ ...editingCompany, notes: e.target.value })}
                placeholder="カジュアル面談での印象、気になった点など"
                style={{
                  width: '100%',
                  padding: '10px',
                  marginTop: '4px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  minHeight: '80px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={closeEditModal}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#e0e0e0',
                  color: '#333',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                キャンセル
              </button>
              <button
                onClick={saveEditCompany}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#4285f4',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
