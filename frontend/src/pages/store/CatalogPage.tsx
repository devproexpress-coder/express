import { FormEvent, useEffect, useState } from 'react';
import { SectionCard } from '../../components/common/SectionCard';
import { orderService } from '../../services/orderService';
import { productService } from '../../services/productService';
import type { Product } from '../../types/product.types';

export function CatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');

  useEffect(() => {
    productService.getProducts().then((items) => {
      setProducts(items);
      setSelectedProductId(items[0]?.id ?? '');
    });
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const product = products.find((entry) => entry.id === selectedProductId);
    if (!product?.supplier?.id) {
      return;
    }

    await orderService.createOrder({
      supplierId: product.supplier.id,
      items: [{ productId: product.id, quantity }],
    });
    setMessage('Commande envoyee au fournisseur.');
  }

  return (
    <SectionCard title="Catalogue fournisseurs" subtitle="Creation rapide de commande par le magasin">
      <div className="two-columns">
        <div className="list">
          {products.map((product) => (
            <article key={product.id} className="list-row">
              <div>
                <strong>{product.name}</strong>
                <p className="muted">
                  {product.supplier?.name} • Stock {product.quantity}
                </p>
              </div>
              <span>{product.price} EUR</span>
            </article>
          ))}
        </div>

        <form className="stack-form" onSubmit={handleSubmit}>
          <select value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)}>
            {products.map((product) => (
              <option value={product.id} key={product.id}>
                {product.name} - {product.supplier?.name}
              </option>
            ))}
          </select>
          <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
          <button className="primary-button" type="submit">
            Creer la commande
          </button>
          {message ? <p className="success-text">{message}</p> : null}
        </form>
      </div>
    </SectionCard>
  );
}
