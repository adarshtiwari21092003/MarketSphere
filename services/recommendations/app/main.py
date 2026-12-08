from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import List

app = FastAPI(title="MarketSphere Discovery Service", version="1.0.0", description="Synthetic-data product recommendations; not a production personalization engine.")
CATALOG = [
    {"id":"p1","name":"Studio Wireless Headphones","category":"Electronics","tags":["audio","tech","music"]},
    {"id":"p2","name":"Everyday Carry Backpack","category":"Accessories","tags":["travel","work","bags"]},
    {"id":"p3","name":"Minimal Ceramic Set","category":"Home","tags":["kitchen","home","design"]},
    {"id":"p4","name":"Essential Running Shoes","category":"Fashion","tags":["fitness","running","shoes"]},
    {"id":"p5","name":"Smart Desk Lamp","category":"Home","tags":["work","lighting","desk"]},
    {"id":"p6","name":"Daily Skincare Kit","category":"Beauty","tags":["care","beauty","daily"]},
]
class RecommendRequest(BaseModel):
    user_id: str = Field(min_length=1, max_length=80)
    interests: List[str] = Field(default_factory=list, max_length=20)
    limit: int = Field(default=4, ge=1, le=10)
@app.get("/health")
def health(): return {"status":"ok","service":"recommendations"}
@app.post("/recommendations")
def recommendations(payload: RecommendRequest):
    interests={x.lower() for x in payload.interests}
    ranked=[]
    for product in CATALOG:
        score=len(interests.intersection(set(product["tags"]+[product["category"].lower()])))
        ranked.append((score,product))
    ranked.sort(key=lambda x:(-x[0],x[1]["id"]))
    has_history=bool(interests)
    return {"user_id":payload.user_id,"items":[p for _,p in ranked[:payload.limit]],"strategy":"interest_match" if has_history else "popular_fallback","explanation":"Matched synthetic interest tags." if has_history else "No browsing history was supplied; showing a stable popular-catalog fallback.","model":"rules-v1"}
