from fastapi.testclient import TestClient
from app.main import app
client=TestClient(app)
def test_health(): assert client.get('/health').json()['status']=='ok'
def test_fallback_is_explained():
    r=client.post('/recommendations',json={'user_id':'demo','limit':3})
    assert r.status_code==200 and r.json()['strategy']=='popular_fallback' and len(r.json()['items'])==3
def test_rejects_bad_limit(): assert client.post('/recommendations',json={'user_id':'demo','limit':99}).status_code==422
