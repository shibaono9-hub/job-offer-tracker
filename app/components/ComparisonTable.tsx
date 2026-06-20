'use client';

import { useState, useEffect } from 'react';
import { db } from '@/app/lib/firebase';
import { ref, onValue } from 'firebase/database';
import { User } from 'firebase/auth';

interface Company {
  id: string;
  name: string;
  category: '本命' | '準本命' | '練習枠';
  stage: string;
  salary: number;
  workStyle: string;
  industry: string;
}

export default function ComparisonTable({ user }: { user: User }) {
  const [companies, setCompanies] = useState<Company[]>([]);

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

  if (companies.length === 0) {
    return (
      <div style={{ padding: '40px', color: '#999', textAlign: 'center' }}>
        <p>企業を追加して比較を開始してください</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ marginBottom: '20px', color: '#333' }}>📈 企業比較表</h2>
      <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid #ddd' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          backgroundColor: 'white'
        }}>
          <thead>
            <tr style={{ backgroundColor: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', fontSize: '14px' }}>企業名</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', fontSize: '14px' }}>カテゴリ</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', fontSize: '14px' }}>進捗</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', fontSize: '14px' }}>年収</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', fontSize: '14px' }}>営業スタイル</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', fontSize: '14px' }}>業界</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company, index) => (
              <tr key={company.id} style={{
                borderBottom: '1px solid #eee',
                backgroundColor: index % 2 === 0 ? 'white' : '#fafafa'
              }}>
                <td style={{ padding: '12px' }}>
                  <strong style={{ color: '#333' }}>{company.name}</strong>
                </td>
                <td style={{ padding: '12px' }}>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    backgroundColor: company.category === '本命' ? '#ffcdd2' : company.category === '準本命' ? '#ffe0b2' : '#bbdefb',
                    color: company.category === '本命' ? '#c62828' : company.category === '準本命' ? '#e65100' : '#1565c0'
                  }}>
                    {company.category}
                  </span>
                </td>
                <td style={{ padding: '12px', fontSize: '14px', color: '#555' }}>
                  {company.stage}
                </td>
                <td style={{ padding: '12px', fontSize: '14px', color: '#555', fontWeight: 'bold' }}>
                  {company.salary}万円
                </td>
                <td style={{ padding: '12px', fontSize: '14px', color: '#555' }}>
                  {company.workStyle || '-'}
                </td>
                <td style={{ padding: '12px', fontSize: '14px', color: '#555' }}>
                  {company.industry || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '20px', padding: '16px', backgroundColor: '#e3f2fd', borderRadius: '8px', fontSize: '13px', color: '#1565c0' }}>
        <p style={{ margin: '0' }}>
          📊 合計 <strong>{companies.length}</strong> 社を比較中
          {companies.some(c => c.category === '本命') && (
            <> | 本命: <strong>{companies.filter(c => c.category === '本命').length}</strong> 社</>
          )}
        </p>
      </div>
    </div>
  );
}
