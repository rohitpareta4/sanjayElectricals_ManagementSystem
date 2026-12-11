
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database import engine, get_db
from models import Base, Product

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Sanjay Electricals API")

# Allow Next.js frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Product input validation
class ProductCreate(BaseModel):
    name: str
    category: str = "General"
    stock: int = 0
    purchase_price: float = 0
    selling_price: float = 0


# Homepage
@app.get("/")
def home():
    return {
        "message": "Sanjay Electricals Backend Running"
    }


# Health check
@app.get("/health")
def health():
    return {
        "status": "running"
    }


# Get all products
@app.get("/products")
def get_products(db: Session = Depends(get_db)):
    return db.query(Product).all()


# Add a new product
@app.post("/products")
def add_product(
    product: ProductCreate,
    db: Session = Depends(get_db)
):
    new_product = Product(**product.model_dump())

    db.add(new_product)
    db.commit()
    db.refresh(new_product)

    return new_product




class ProductUpdate(BaseModel):
    name: str
    category: str = "General"
    stock: int = 0
    purchase_price: float = 0
    selling_price: float = 0


@app.put("/products/{product_id}")
def update_product(
    product_id: int,
    product: ProductUpdate,
    db: Session = Depends(get_db)
):
    existing_product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if existing_product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    existing_product.name = product.name
    existing_product.category = product.category
    existing_product.stock = product.stock
    existing_product.purchase_price = product.purchase_price
    existing_product.selling_price = product.selling_price

    db.commit()
    db.refresh(existing_product)

    return existing_product



# Delete a product
@app.delete("/products/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    db.delete(product)
    db.commit()

    return {
        "message": "Product deleted successfully"
    }
