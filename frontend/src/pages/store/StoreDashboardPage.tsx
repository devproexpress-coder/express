import { useEffect, useState } from 'react';
import { SectionCard } from '../../components/common/SectionCard';
import { api } from '../../services/api';
import { CatalogPage } from './CatalogPage';

export function StoreDashboardPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get('/analytics/my').then((response) => setData(response.data.data));
  }, []);

  return (
    <div className="page-grid">
      <SectionCard title="Vue magasin" subtitle="Catalogue multi-fournisseurs et commandes">
        <div className="stats-grid">
          <article className="stat-card">
            <span>Commandes recentes</span>
            <strong>{data?.orders?.length ?? 0}</strong>
          </article>
          <article className="stat-card">
            <span>Depense recente</span>
            <strong>{data?.spend ?? 0} EUR</strong>
          </article>
        </div>
      </SectionCard>
      <CatalogPage />
    </div>
  );
}
