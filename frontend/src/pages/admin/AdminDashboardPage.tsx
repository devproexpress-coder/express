import { FormEvent, useEffect, useState } from 'react';
import { SectionCard } from '../../components/common/SectionCard';
import { adminService } from '../../services/adminService';
import type { CreateStorePayload, CreateSupplierPayload } from '../../types/admin.types';

export function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState<any>(null);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [supplierForm, setSupplierForm] = useState<CreateSupplierPayload>({
    name: '',
    email: '',
    firstName: '',
    lastName: '',
    temporaryPassword: '',
  });
  const [storeForm, setStoreForm] = useState<CreateStorePayload>({
    name: '',
    email: '',
    firstName: '',
    lastName: '',
    temporaryPassword: '',
  });

  useEffect(() => {
    Promise.all([adminService.getDashboard(), adminService.getSuppliers(), adminService.getStores()]).then(
      ([dash, supplierList, storeList]) => {
        setDashboard(dash);
        setSuppliers(supplierList);
        setStores(storeList);
      },
    );
  }, []);

  async function createSupplier(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await adminService.createSupplier(supplierForm);
    setMessage('Fournisseur cree par l admin.');
    setSuppliers(await adminService.getSuppliers());
    setSupplierForm({ name: '', email: '', firstName: '', lastName: '', temporaryPassword: '' });
  }

  async function createStore(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await adminService.createStore(storeForm);
    setMessage('Magasin cree par l admin.');
    setStores(await adminService.getStores());
    setStoreForm({ name: '', email: '', firstName: '', lastName: '', temporaryPassword: '' });
  }

  return (
    <div className="page-grid">
      <SectionCard title="Vue globale" subtitle="Pilotage, onboarding ferme et supervision">
        <div className="stats-grid">
          <article className="stat-card">
            <span>Utilisateurs</span>
            <strong>{dashboard?.totals?.users ?? 0}</strong>
          </article>
          <article className="stat-card">
            <span>Fournisseurs</span>
            <strong>{dashboard?.totals?.suppliers ?? 0}</strong>
          </article>
          <article className="stat-card">
            <span>Magasins</span>
            <strong>{dashboard?.totals?.stores ?? 0}</strong>
          </article>
          <article className="stat-card">
            <span>Produits</span>
            <strong>{dashboard?.totals?.products ?? 0}</strong>
          </article>
        </div>
      </SectionCard>

      <div className="two-columns">
        <SectionCard title="Creer un fournisseur" subtitle="Seulement l admin peut ouvrir un compte">
          <form className="stack-form" onSubmit={createSupplier}>
            <input placeholder="Nom fournisseur" value={supplierForm.name} onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })} />
            <input placeholder="Email" value={supplierForm.email} onChange={(e) => setSupplierForm({ ...supplierForm, email: e.target.value })} />
            <input placeholder="Prenom" value={supplierForm.firstName} onChange={(e) => setSupplierForm({ ...supplierForm, firstName: e.target.value })} />
            <input placeholder="Nom" value={supplierForm.lastName} onChange={(e) => setSupplierForm({ ...supplierForm, lastName: e.target.value })} />
            <input
              placeholder="Mot de passe temporaire"
              value={supplierForm.temporaryPassword}
              onChange={(e) => setSupplierForm({ ...supplierForm, temporaryPassword: e.target.value })}
            />
            <button className="primary-button" type="submit">
              Creer le fournisseur
            </button>
          </form>
        </SectionCard>

        <SectionCard title="Creer un magasin" subtitle="Aucun self-signup public">
          <form className="stack-form" onSubmit={createStore}>
            <input placeholder="Nom magasin" value={storeForm.name} onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })} />
            <input placeholder="Email" value={storeForm.email} onChange={(e) => setStoreForm({ ...storeForm, email: e.target.value })} />
            <input placeholder="Prenom" value={storeForm.firstName} onChange={(e) => setStoreForm({ ...storeForm, firstName: e.target.value })} />
            <input placeholder="Nom" value={storeForm.lastName} onChange={(e) => setStoreForm({ ...storeForm, lastName: e.target.value })} />
            <input
              placeholder="Mot de passe temporaire"
              value={storeForm.temporaryPassword}
              onChange={(e) => setStoreForm({ ...storeForm, temporaryPassword: e.target.value })}
            />
            <button className="primary-button" type="submit">
              Creer le magasin
            </button>
          </form>
        </SectionCard>
      </div>

      {message ? <p className="success-text">{message}</p> : null}

      <div className="two-columns">
        <SectionCard title="Fournisseurs">
          <div className="list">
            {suppliers.map((supplier) => (
              <article key={supplier.id} className="list-row">
                <strong>{supplier.name}</strong>
                <span>{supplier.email}</span>
              </article>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Magasins">
          <div className="list">
            {stores.map((store) => (
              <article key={store.id} className="list-row">
                <strong>{store.name}</strong>
                <span>{store.email}</span>
              </article>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
