from typing import Annotated
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session
from pydantic import BaseModel, ConfigDict

from .database import get_db
from .models import Game, Kategori

app = FastAPI(title="Api Koleksi Game")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"]
)

DB = Annotated[Session, Depends(get_db)]

class GameIn(BaseModel):
    judul: str
    teknologi: str
    tahun: int
    tautan: str
    kategori_id: int

class GameOut(GameIn):
    model_config = ConfigDict(from_attributes=True)
    id: int
@app.get("/")
def beranda():   
    return {"pesan": "API Koleksi Game berjalan" }

@app.get("/kategori")
def daftar_kategori(db: DB):
    return db.scalars(select(Kategori)).all()

@app.get("/item", response_model=list[GameOut])
def daftar(db: DB):
    return db.scalars(select(Game)).all()

@app.post("/item", response_model=GameOut, status_code=201)
def tambah(g: GameIn, db: DB):
    if not db.get(Kategori, g.kategori_id):
        raise HTTPException(404, "Kategori tidak ditemukan")
    
    baru = Game(**g.model_dump())
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return baru

@app.put("/item/{id}", response_model=GameOut)
def ubah(id: int, g: GameIn, db: DB):
    game = db.get(Game, id)
    
    if game:
        if not db.get(Kategori, g.kategori_id):
             raise HTTPException(status_code=404, 
                            detail="Kategori tidak ditemukan")
   
        game.judul = g.judul
        game.teknologi = g.teknologi
        game.tahun = g.tahun
        game.tautan = g.tautan
        game.kategori_id = g.kategori_id
        
        db.commit()
        db.refresh(game)
        return game

    raise HTTPException(
        status_code=404,
        detail="Game tidak ditemukan")


@app.delete("/item/{id}", status_code=204)
def hapus(id: int, db: DB):
    game = db.get(Game, id)
    
    if game:
        db.delete(game)
        db.commit()
        return
    
    raise HTTPException(
        status_code=404,
        detail="Game tidak ditemukan")
    
   
    