import { FormEvent, useEffect, useState } from 'react';
import { SectionCard } from '../../components/common/SectionCard';
import { productService } from '../../services/productService';
import type { Product } from '../../types/product.types';

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState({
    sku: '',
    name: '',
    price: 0,
    quantity: 0,
    unit: 'pcs',
  });

  useEffect(() => {
    productService.getProducts().then(setProducts);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await productService.createProduct(form);
    setProducts(await productService.getProducts());
    setForm({ sku: '', name: '', price: 0, quantity: 0, unit: 'pcs' });
  }

  return (
    <SectionCard title="Catalogue fournisseur" subtitle="Ajout rapide de references et suivi du stock">
      <div className="two-columns">
        <form className="stack-form" onSubmit={handleSubmit}>
          <input placeholder="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
          <input placeholder="Nom produit" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input
            placeholder="Prix"
            type="number"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
          />
          <input
            placeholder="Stock"
            type="number"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
          />
          <input placeholder="Unite" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          <button type="submit" className="primary-button">
            Ajouter le produit
          </button>
        </form>

        <div className="list">
          {products.map((product) => (
            <article key={product.id} className="list-row">
              <div>
                <strong>{product.name}</strong>
                <p className="muted">
                  {product.sku} • {product.quantity} {product.unit}
                </p>
              </div>
              <span>{product.price} EUR</span>
            </article>
          ))}
        </div>
      </div>
    </SectionCard>
  );
}
