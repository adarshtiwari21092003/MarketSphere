from fastapi import FastAPI
from pydantic import BaseModel, Field
from decimal import Decimal, ROUND_HALF_UP
app=FastAPI(title='MarketSphere Pricing & Feed Engine',version='1.0.0')
class PriceRequest(BaseModel): price: Decimal=Field(gt=0); discount_percent: int=Field(default=0,ge=0,le=90); commission_percent: int=Field(default=10,ge=0,le=50)
@app.get('/health')
def health(): return {'status':'ok','service':'pricing'}
@app.post('/calculate')
def calculate(payload:PriceRequest):
    factor=Decimal(1)-Decimal(payload.discount_percent)/100
    customer= (payload.price*factor).quantize(Decimal('0.01'),rounding=ROUND_HALF_UP)
    commission=(customer*Decimal(payload.commission_percent)/100).quantize(Decimal('0.01'),rounding=ROUND_HALF_UP)
    return {'original_price':str(payload.price),'discounted_price':str(customer),'commission':str(commission),'seller_net':str(customer-commission),'currency':'USD','rule_version':'pricing-v1'}
