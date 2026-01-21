from pydantic import BaseModel, Field, ConfigDict
from typing import List
from datetime import datetime, timezone
import uuid

class CartItem(BaseModel):
    product_id: str
    quantity: int = Field(gt=0)
    size: str = ""
    color: str = ""

class Cart(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    items: List[CartItem] = []
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CartItemAdd(BaseModel):
    product_id: str
    quantity: int = Field(gt=0)
    size: str = ""
    color: str = ""

class CartItemUpdate(BaseModel):
    quantity: int = Field(gt=0)

class CartResponse(BaseModel):
    id: str
    user_id: str
    items: List[CartItem]
    updated_at: datetime
