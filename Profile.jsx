import { useState, useEffect } from 'react';
import { Container, Alert, Button, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import '../css/Profile.css';

export default function Profile() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const fetchOrders = async () => {
    try {
      const res = await api.get('/profile/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login');
      } else {
        setError('Ошибка загрузки заказов');
      }
    }
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchOrders();
  }, [token, navigate]);

  const handleDelete = async (id) => {
    if (!window.confirm('Вы уверены, что хотите удалить заказ?')) return;
    
    try {
      await api.delete(`/profile/orders/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchOrders(); // Обновляем список
    } catch (err) {
      alert(err.response?.data?.error || 'Ошибка при удалении');
    }
  };

  return (
    <Container className="profile-container">
      <h2 className="page-title">Личный кабинет</h2>
      
      {error && <Alert variant="danger">{error}</Alert>}
      
      {orders.length === 0 ? (
        <p className="text-muted">У вас пока нет заказов.</p>
      ) : (
        orders.map((order) => (
          <div key={order.id} className="order-card">
            <div className="order-header">
              <div>
                <strong>Заказ №{order.id}</strong> от {new Date(order.created_at).toLocaleDateString()}
              </div>
              <Badge bg={order.status === 'Новый' ? 'primary' : order.status === 'Подтвержден' ? 'success' : 'danger'}>
                {order.status}
              </Badge>
            </div>
            
            <div className="order-body">
              <p><strong>Сумма:</strong> {order.total_price} ₽</p>
              <ul className="order-items-list">
                {order.items.map((item, idx) => (
                  <li key={idx}>
                    {item.name} — <strong>{item.quantity} шт.</strong>
                  </li>
                ))}
              </ul>

              {/* Отображение причины отказа, если заказ отменен */}
              {order.status === 'Отменен' && order.cancel_reason && (
                <Alert variant="danger" className="mt-3 mb-0">
                  <strong>Причина отмены:</strong> {order.cancel_reason}
                </Alert>
              )}
            </div>

            {order.status === 'Новый' && (
              <div className="order-footer">
                <Button variant="outline-danger" size="sm" onClick={() => handleDelete(order.id)}>
                  Удалить заказ
                </Button>
              </div>
            )}
          </div>
        ))
      )}
    </Container>
  );
}