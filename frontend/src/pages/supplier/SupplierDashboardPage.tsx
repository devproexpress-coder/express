import { useEffect, useState } from 'react';
import { SectionCard } from '../../components/common/SectionCard';
import { api } from '../../services/api';
import { ProductsPage } from './ProductsPage';

export function SupplierDashboardPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get('/analytics/my').then((response) => setData(response.data.data));
  }, []);

  return (
    <div className="page-grid">
      <SectionCard title="Vue fournisseur" subtitle="Commandes recues et pilotage du catalogue">
        <div className="stats-grid">
          <article className="stat-card">
            <span>Produits actifs</span>
            <strong>{data?.products ?? 0}</strong>
          </article>
          <article className="stat-card">
            <span>Dernieres commandes</span>
            <strong>{data?.orders?.length ?? 0}</strong>
          </article>
        </div>
      </SectionCard>
      <ProductsPage />
    </div>
  );
}
