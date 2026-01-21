from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List
from datetime import datetime, timezone
import uuid

class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    price: float = Field(gt=0)
    category: str
    sub_category: Optional[str] = None
    stock: int = Field(ge=0)
    images: List[str] = []
    sizes: List[str] = []
    colors: List[str] = []
    rating: float = Field(default=0.0, ge=0, le=5)
    reviews_count: int = Field(default=0, ge=0)
    is_active: bool = True
    is_featured: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    description: str
    price: float = Field(gt=0)
    category: str
    sub_category: Optional[str] = None
    stock: int = Field(ge=0)
    images: List[str] = []
    sizes: List[str] = []
    colors: List[str] = []
    is_featured: bool = False

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = Field(None, gt=0)
    category: Optional[str] = None
    sub_category: Optional[str] = None
    stock: Optional[int] = Field(None, ge=0)
    images: Optional[List[str]] = None
    sizes: Optional[List[str]] = None
    colors: Optional[List[str]] = None
    is_active: Optional[bool] = None
    is_featured: Optional[bool] = None

class ProductResponse(BaseModel):
    id: str
    name: str
    description: str
    price: float
    category: str
    sub_category: Optional[str] = None
    stock: int
    images: List[str]
    sizes: List[str]
    colors: List[str]
    rating: float
    reviews_count: int
    is_active: bool
    is_featured: bool
    created_at: datetime
    updated_at: datetime
