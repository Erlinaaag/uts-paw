from sqlalchemy import String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from .database import Base

class kategori(Base):
    __tablename__ = "kategori"
    
    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(50), unique=True)
    
class Game(Base):
    __tablename__ = "game"
    
    id: Mapped[int] = mapped_column(primary_key=True)
    judul: Mapped[str] = mapped_column(String(120))
    teknologi: Mapped[str] 
    tahun: Mapped[int] 
    tautan: Mapped[str] 
    kategori_id: Mapped[int] = mapped_column(
        ForeignKey("kategori.id")
    )