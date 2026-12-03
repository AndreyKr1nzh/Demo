import { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Form, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import '../css/Cart.css';

export default function Cart() {
  const [cart, setCart] = useState([]);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem('cart')) || []);
  }, []);

  // Изменение количества
  const handleQuantityChange = (id, newQuantity) => {
    if (newQuantity < 1) return;
    let currentCart = JSON.parse(localStorage.getItem('cart')) || [];
    currentCart = currentCart.map(item => item.id === id ? { ...item, quantity: newQuantity } : item);
    localStorage.setItem('cart', JSON.stringify(currentCart));
    setCart(currentCart);
    window.dispatchEvent(new Event('cartUpdated'));
  };

  // Удаление товара
  const handleRemove = (id) => {
    let currentCart = JSON.parse(localStorage.getItem('cart')) || [];
    currentCart = currentCart.filter(item => item.id !== id);
    localStorage.setItem('cart', JSON.stringify(currentCart));
    setCart(currentCart);
    window.dispatchEvent(new Event('cartUpdated'));
  };

  // Оформление
  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const token = localStorage.getItem('token');
    if (!token) return setError('Необходимо войти в систему');
    if (!password) return setError('Введите пароль');
    
    try {
      await api.post('/orders', 
        { items: cart, password },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      localStorage.setItem('cart', '[]'); // Очищаем корзину
      window.dispatchEvent(new Event('cartUpdated'));
      setSuccess('Заказ сформирован!');
      setTimeout(() => navigate('/'), 2000);
      
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка при создании заказа');
    }
  };

  const totalSum = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cart.length === 0) {
    return (
      <Container className="cart-container text-center">
        <h2 className="page-title">Корзина</h2>
        <p className="no-results">Ваша корзина пуста</p>
        <Link to="/catalog" className="btn btn-brand mt-3">Перейти в каталог</Link>
      </Container>
    );
  }

  return (
    <Container className="cart-container">
      <h2 className="page-title">Корзина</h2>

      <Row>
        <Col md={8}>
          {cart.map((item) => (
            <div key={item.id} className="cart-item">
              <div>
                <h5>{item.name}</h5>
                <p className="cart-item-price">{item.price} ₽</p>
              </div>
              <div className="d-flex align-items-center gap-3">
                <Form.Control
                  type="number" min="1" value={item.quantity}
                  onChange={(e) => handleQuantityChange(item.id, Number(e.target.value))}
                  className="quantity-input"
                />
                <span className="fw-bold" style={{ minWidth: '80px', textAlign: 'right' }}>
                  {item.price * item.quantity} ₽
                </span>
                <Button variant="outline-danger" size="sm" onClick={() => handleRemove(item.id)}>
                  Удалить
                </Button>
              </div>
            </div>
          ))}
        </Col>

        <Col md={4}>
          <div className="checkout-panel">
            <h4>Итого: <span className="total-price">{totalSum} ₽</span></h4>
            
            {error && <Alert variant="danger" className="mt-3">{error}</Alert>}
            {success && <Alert variant="success" className="mt-3">{success}</Alert>}

            <Form onSubmit={handleCheckout} className="mt-3">
              <Form.Group className="mb-3">
                <Form.Label>Введите пароль</Form.Label>
                <Form.Control
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Пароль"
                />
              </Form.Group>
              <Button type="submit" className="btn-brand w-100 py-2">
                Сформировать заказ
              </Button>
            </Form>
          </div>
        </Col>
      </Row>
    </Container>
  );
}