import { Container, Row, Col, Card } from 'react-bootstrap';
import '../css/Contacts.css';

export default function Contacts() {
  return (
    <Container className="contacts-container">
      <h2 className="page-title">Контакты</h2>
      
      <Row className="g-4">
        <Col md={5}>
          <Card className="contact-card h-100">
            <Card.Body>
              <h4>Наш магазин</h4>
              <p><strong>Адрес:</strong> г. Москва, ул. Пушкина, д. 10</p>
              <p><strong>Телефон:</strong> +7 (999) 123-45-67</p>
              <p><strong>Email:</strong> info@bookworld.ru</p>
              <p><strong>Время работы:</strong> Пн-Пт с 10:00 до 20:00</p>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={7}>
          <div className="map-container">
            <img 
              src="https://static-maps.yandex.ru/1.x/?ll=37.617635,55.755814&z=13&l=map&size=600,400" 
              alt="Карта" 
              className="map-image"
            />
          </div>
        </Col>
      </Row>
    </Container>
  );
}