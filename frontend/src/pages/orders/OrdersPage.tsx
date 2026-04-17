import { useEffect, useState } from 'react';
import { SectionCard } from '../../components/common/SectionCard';
import { useAuth } from '../../context/AuthContext';
import { orderService } from '../../services/orderService';
import type { Order } from '../../types/order.types';

export function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    orderService.getOrders().then(setOrders);
  }, []);

  async function markPrepared(orderId: string) {
    await orderService.updateStatus(orderId, 'PREPARED', 'Mis a jour depuis le dashboard');
    setOrders(await orderService.getOrders());
    setMessage('Statut mis a jour.');
  }

  async function cancelOrder(orderId: string) {
    await orderService.updateStatus(orderId, 'CANCELLED', 'Annulation depuis le dashboard');
    setOrders(await orderService.getOrders());
    setMessage('Commande annulee.');
  }

  return (
    <SectionCard title="Commandes" subtitle="Suivi transversal selon votre role">
      {message ? <p className="success-text">{message}</p> : null}
      <div className="list">
        {orders.map((order) => (
          <article key={order.id} className="list-row wide">
            <div>
              <strong>{order.orderNumber}</strong>
              <p className="muted">
                {order.store.name} → {order.supplier.name}
              </p>
              <p className="muted">Statut: {order.status}</p>
            </div>
            <div className="row-actions">
              <span>{order.finalAmount} EUR</span>
              {user?.role === 'SUPPLIER' ? (
                <button className="ghost-button" onClick={() => markPrepared(order.id)}>
                  Passer en PREPARED
                </button>
              ) : null}
              {user?.role === 'STORE' ? (
                <button className="ghost-button" onClick={() => cancelOrder(order.id)}>
                  Annuler
                </button>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </SectionCard>
  );
}
