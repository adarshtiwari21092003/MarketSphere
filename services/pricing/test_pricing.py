from fastapi.testclient import TestClient
from app.main import app
client=TestClient(app)
def test_discount_and_commission_are_deterministic():
    response=client.post('/calculate',json={'price':'100.00','discount_percent':20,'commission_percent':10})
    assert response.status_code==200
    assert response.json()['discounted_price']=='80.00'
    assert response.json()['commission']=='8.00'
    assert response.json()['seller_net']=='72.00'
def test_rejects_negative_price():
    assert client.post('/calculate',json={'price':'-1'}).status_code==422
