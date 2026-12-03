import { useState, useEffect } from 'react';
import { Container, Tabs, Tab, Table, Badge, Button, Form, Alert } from 'react-bootstrap';
import api from '../api';
import '../css/Admin.css';

export default function Admin() {
  const [activeTab, setActiveTab] = useState('orders');
  const token = localStorage.getItem('token');

  // Общие настройки для запросов
  const config = { headers: { Authorization: `Bearer ${token}` } };

  return (
    <Container className="admin-container">
      <h2 className="page-title">Панель администратора</h2>

      <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-4">
        <Tab eventKey="orders" title="Заказы">
          <AdminOrders config={config} />
        </Tab>
        <Tab eventKey="products" title="Товары">
          <AdminProducts config={config} />
        </Tab>
        <Tab eventKey="categories" title="Категории">
          <AdminCategories config={config} />
        </Tab>
      </Tabs>
    </Container>
  );
}

// --- КОМПОНЕНТ ЗАКАЗОВ ---
function AdminOrders({ config }) {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');

  const fetchOrders = async () => {
    const res = await api.get(`/admin/orders?status=${filter}`, config);
    setOrders(res.data);
  };

  useEffect(() => { fetchOrders(); }, [filter]);

  const handleStatusChange = async (id, status) => {
    let reason = null;
    if (status === 'Отменен') {
      reason = prompt('Укажите причину отмены:');
      if (!reason) return; // Если передумали
    }
    await api.put(`/admin/orders/${id}`, { status, cancel_reason: reason }, config);
    fetchOrders();
  };

  return (
    <>
      <Form.Select className="mb-3 w-25" value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="all">Все заказы</option>
        <option value="Новый">Новые</option>
        <option value="Подтвержден">Подтвержденные</option>
        <option value="Отменен">Отмененные</option>
      </Form.Select>

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Дата</th>
            <th>ФИО заказчика</th>
            <th>Кол-во товаров</th>
            <th>Статус</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(o => (
            <tr key={o.id}>
              <td>{new Date(o.created_at).toLocaleString()}</td>
              <td>{o.surname} {o.name} {o.patronymic}</td>
              <td>{o.total_items} шт.</td>
              <td>
                <Badge bg={o.status === 'Новый' ? 'primary' : o.status === 'Подтвержден' ? 'success' : 'danger'}>
                  {o.status}
                </Badge>
              </td>
              <td>
                {o.status === 'Новый' && (
                  <>
                    <Button variant="success" size="sm" className="me-2" onClick={() => handleStatusChange(o.id, 'Подтвержден')}>Подтвердить</Button>
                    <Button variant="danger" size="sm" onClick={() => handleStatusChange(o.id, 'Отменен')}>Отменить</Button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}

// --- КОМПОНЕНТ ТОВАРОВ ---
function AdminProducts({ config }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', category: '', price: '', year: '', country: '', model: '', in_stock: true });

  const fetchData = async () => {
    const [prodRes, catRes] = await Promise.all([
      api.get('/products'),
      api.get('/admin/categories')
    ]);
    setProducts(prodRes.data);
    setCategories(catRes.data);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/admin/products', form, config);
    setForm({ name: '', category: '', price: '', year: '', country: '', model: '', in_stock: true });
    fetchData();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Удалить товар?')) {
      await api.delete(`/admin/products/${id}`, config);
      fetchData();
    }
  };

  return (
    <>
      <Form onSubmit={handleSubmit} className="mb-4 p-3 bg-light rounded">
        <h5>Добавить товар</h5>
        <div className="d-flex gap-2 flex-wrap">
          <Form.Control placeholder="Название" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          <Form.Select value={form.category} onChange={e => setForm({...form, category: e.target.value})} required>
            <option value="">Выберите категорию</option>
            {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </Form.Select>
          <Form.Control type="number" placeholder="Цена" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required />
          <Form.Control type="number" placeholder="Год" value={form.year} onChange={e => setForm({...form, year: e.target.value})} required />
          <Form.Control placeholder="Страна" value={form.country} onChange={e => setForm({...form, country: e.target.value})} required />
          <Form.Control placeholder="ISBN" value={form.model} onChange={e => setForm({...form, model: e.target.value})} required />
          <Button type="submit" className="btn-brand">Добавить</Button>
        </div>
      </Form>

      <Table striped bordered hover responsive>
        <thead><tr><th>Название</th><th>Цена</th><th>Действие</th></tr></thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.price} ₽</td>
              <td><Button variant="outline-danger" size="sm" onClick={() => handleDelete(p.id)}>Удалить</Button></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}

// --- КОМПОНЕНТ КАТЕГОРИЙ ---
function AdminCategories({ config }) {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [error, setError] = useState('');

  const fetchCategories = async () => {
    const res = await api.get('/admin/categories');
    setCategories(res.data);
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/admin/categories', { name, slug }, config);
      setName(''); setSlug('');
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка при добавлении');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Удалить категорию?')) {
      await api.delete(`/admin/categories/${id}`, config);
      fetchCategories();
    }
  };

  return (
    <>
      <Form onSubmit={handleAdd} className="mb-4 d-flex gap-2 w-50">
        <Form.Control placeholder="Название (напр. Поэзия)" value={name} onChange={e => setName(e.target.value)} required />
        <Form.Control placeholder="Slug (напр. poetry)" value={slug} onChange={e => setSlug(e.target.value)} required />
        <Button type="submit" className="btn-brand">Добавить</Button>
      </Form>

      {error && <Alert variant="danger" className="w-50">{error}</Alert>}

      <Table striped bordered hover w-50>
        <thead><tr><th>Название</th><th>Slug</th><th>Действие</th></tr></thead>
        <tbody>
          {categories.map(c => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.slug}</td>
              <td><Button variant="outline-danger" size="sm" onClick={() => handleDelete(c.id)}>Удалить</Button></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}