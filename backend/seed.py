import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os
from pathlib import Path
from datetime import datetime, timezone
import uuid
from utils.auth import get_password_hash

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

async def seed_database():
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]
    
    print("🌱 Seeding database...")
    
    existing_admin = await db.users.find_one({"email": "admin@ecommerce.com"})
    if not existing_admin:
        admin_user = {
            "id": str(uuid.uuid4()),
            "email": "admin@ecommerce.com",
            "password_hash": get_password_hash("admin123"),
            "full_name": "Admin User",
            "role": "admin",
            "is_active": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(admin_user)
        print("✅ Admin user created (email: admin@ecommerce.com, password: admin123)")
    else:
        print("ℹ️  Admin user already exists")
    
    existing_products = await db.products.count_documents({})
    if existing_products == 0:
        sample_products = [
            {
                "id": str(uuid.uuid4()),
                "name": "Classic Cotton T-Shirt",
                "description": "Comfortable 100% cotton t-shirt perfect for everyday wear. Soft fabric with a relaxed fit.",
                "price": 29.99,
                "category": "Men's Wear",
                "sub_category": "T-Shirts",
                "stock": 50,
                "images": [
                    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800",
                    "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=800"
                ],
                "sizes": ["S", "M", "L", "XL", "XXL"],
                "colors": ["White", "Black", "Navy", "Gray"],
                "rating": 4.5,
                "reviews_count": 24,
                "is_active": True,
                "is_featured": True,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Slim Fit Denim Jeans",
                "description": "Modern slim fit jeans crafted from premium denim. Features a comfortable stretch for all-day wear.",
                "price": 79.99,
                "category": "Men's Wear",
                "sub_category": "Jeans",
                "stock": 35,
                "images": [
                    "https://images.unsplash.com/photo-1542272604-787c3835535d?w=800",
                    "https://images.unsplash.com/photo-1475178626620-a4d074967452?w=800"
                ],
                "sizes": ["28", "30", "32", "34", "36", "38"],
                "colors": ["Dark Blue", "Light Blue", "Black"],
                "rating": 4.7,
                "reviews_count": 18,
                "is_active": True,
                "is_featured": True,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Floral Summer Dress",
                "description": "Light and breezy floral dress perfect for warm weather. Flattering silhouette with adjustable straps.",
                "price": 59.99,
                "category": "Women's Wear",
                "sub_category": "Dresses",
                "stock": 42,
                "images": [
                    "https://images.unsplash.com/photo-1581020602772-1625db29dc00?w=800",
                    "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800"
                ],
                "sizes": ["XS", "S", "M", "L", "XL"],
                "colors": ["Floral Blue", "Floral Pink", "Floral Yellow"],
                "rating": 4.8,
                "reviews_count": 31,
                "is_active": True,
                "is_featured": True,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Leather Crossbody Bag",
                "description": "Elegant leather crossbody bag with multiple compartments. Perfect for everyday use or special occasions.",
                "price": 89.99,
                "category": "Accessories",
                "sub_category": "Bags",
                "stock": 25,
                "images": [
                    "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800",
                    "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800"
                ],
                "sizes": ["One Size"],
                "colors": ["Brown", "Black", "Tan"],
                "rating": 4.6,
                "reviews_count": 15,
                "is_active": True,
                "is_featured": False,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Casual Polo Shirt",
                "description": "Classic polo shirt in breathable pique cotton. Versatile piece that works for both casual and smart-casual looks.",
                "price": 39.99,
                "category": "Men's Wear",
                "sub_category": "Polo Shirts",
                "stock": 60,
                "images": [
                    "https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=800"
                ],
                "sizes": ["S", "M", "L", "XL", "XXL"],
                "colors": ["Navy", "White", "Red", "Green"],
                "rating": 4.4,
                "reviews_count": 22,
                "is_active": True,
                "is_featured": False,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Cozy Knit Sweater",
                "description": "Warm and cozy knit sweater perfect for chilly days. Soft blend of cotton and wool.",
                "price": 69.99,
                "category": "Women's Wear",
                "sub_category": "Sweaters",
                "stock": 38,
                "images": [
                    "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800"
                ],
                "sizes": ["XS", "S", "M", "L", "XL"],
                "colors": ["Beige", "Burgundy", "Forest Green"],
                "rating": 4.9,
                "reviews_count": 27,
                "is_active": True,
                "is_featured": True,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Kids Graphic Tee",
                "description": "Fun and colorful graphic t-shirt for kids. Soft cotton fabric that's gentle on sensitive skin.",
                "price": 19.99,
                "category": "Kids",
                "sub_category": "T-Shirts",
                "stock": 70,
                "images": [
                    "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800"
                ],
                "sizes": ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"],
                "colors": ["Blue", "Pink", "Yellow", "Green"],
                "rating": 4.7,
                "reviews_count": 19,
                "is_active": True,
                "is_featured": False,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Classic Blazer",
                "description": "Timeless blazer in premium fabric. Perfect for the office or formal occasions.",
                "price": 129.99,
                "category": "Women's Wear",
                "sub_category": "Blazers",
                "stock": 20,
                "images": [
                    "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=800"
                ],
                "sizes": ["XS", "S", "M", "L", "XL"],
                "colors": ["Black", "Navy", "Gray"],
                "rating": 4.6,
                "reviews_count": 14,
                "is_active": True,
                "is_featured": False,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Athletic Running Shorts",
                "description": "Lightweight and breathable running shorts with moisture-wicking technology.",
                "price": 34.99,
                "category": "Men's Wear",
                "sub_category": "Activewear",
                "stock": 55,
                "images": [
                    "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=800"
                ],
                "sizes": ["S", "M", "L", "XL", "XXL"],
                "colors": ["Black", "Navy", "Gray", "Blue"],
                "rating": 4.5,
                "reviews_count": 16,
                "is_active": True,
                "is_featured": False,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Elegant Evening Gown",
                "description": "Stunning evening gown perfect for special occasions. Features elegant draping and flattering fit.",
                "price": 149.99,
                "category": "Women's Wear",
                "sub_category": "Formal",
                "stock": 15,
                "images": [
                    "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800"
                ],
                "sizes": ["XS", "S", "M", "L", "XL"],
                "colors": ["Black", "Navy", "Burgundy", "Emerald"],
                "rating": 4.9,
                "reviews_count": 12,
                "is_active": True,
                "is_featured": True,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat()
            }
        ]
        
        await db.products.insert_many(sample_products)
        print(f"✅ Inserted {len(sample_products)} sample products")
    else:
        print(f"ℹ️  Database already has {existing_products} products")
    
    client.close()
    print("✅ Database seeding completed!")

if __name__ == "__main__":
    asyncio.run(seed_database())
