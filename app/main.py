import os
from datetime import datetime, timedelta, timezone
from typing import Optional, List

from fastapi import FastAPI, Depends, HTTPException, Header, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from jose import jwt, JWTError
from passlib.context import CryptContext
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, Column, Integer, String, Text, Boolean, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker, Session


APP_NAME = os.getenv("APP_NAME", "PD Sentra Atap Backend")
POSTGRES_DB = os.getenv("POSTGRES_DB", "pd_sentra_atap")
POSTGRES_USER = os.getenv("POSTGRES_USER", "pd_sentra_atap")
POSTGRES_PASSWORD = os.getenv("POSTGRES_PASSWORD", "password")
DB_HOST = os.getenv("DB_HOST", "db")
JWT_SECRET = os.getenv("JWT_SECRET", "change-me")
ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "SentraAtap2026")
CORS_ORIGINS = [x.strip() for x in os.getenv("CORS_ORIGINS", "").split(",") if x.strip()]

DATABASE_URL = f"postgresql+psycopg2://{POSTGRES_USER}:{POSTGRES_PASSWORD}@{DB_HOST}:5432/{POSTGRES_DB}"

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    brand = Column(String(120), nullable=False, default="")
    name = Column(String(180), nullable=False, default="")
    category = Column(String(120), nullable=False, default="")
    color = Column(String(180), nullable=True, default="")
    price = Column(String(120), nullable=True, default="Hubungi Admin")
    size = Column(String(120), nullable=True, default="")
    coverage = Column(String(120), nullable=True, default="")
    tiles_per_m2 = Column(String(40), nullable=True, default="")
    description = Column(Text, nullable=True, default="")
    image = Column(Text, nullable=True, default="")
    active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class SiteSetting(Base):
    __tablename__ = "site_settings"

    id = Column(Integer, primary_key=True)
    store_name = Column(String(160), nullable=False, default="PD Sentra Atap")
    whatsapp = Column(String(40), nullable=False, default="6281284665004")
    address = Column(Text, nullable=False, default="Jl. DI. Panjaitan No.41A Kav.17, RT.14/RW.2, Cipinang Cempedak, Jatinegara, East Jakarta City, Jakarta 13340")
    map_embed = Column(Text, nullable=True, default="https://maps.app.goo.gl/HdpHf91g1cN5CdHTA")
    contact_headline = Column(Text, nullable=True, default="Hubungi PD Sentra Atap untuk konsultasi genteng dan kebutuhan atap Anda.")
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class QuoteLead(Base):
    __tablename__ = "quote_leads"

    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String(160), nullable=False, default="")
    customer_whatsapp = Column(String(60), nullable=False, default="")
    project_location = Column(Text, nullable=True, default="")
    product_id = Column(Integer, nullable=True)
    area = Column(String(80), nullable=True, default="")
    need_type = Column(String(120), nullable=True, default="")
    urgency = Column(String(120), nullable=True, default="")
    attachment_name = Column(Text, nullable=True, default="")
    notes = Column(Text, nullable=True, default="")
    message = Column(Text, nullable=True, default="")
    status = Column(String(40), nullable=False, default="Baru")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class LoginIn(BaseModel):
    username: str
    password: str


class TokenOut(BaseModel):
    token: str
    token_type: str = "bearer"


class ProductIn(BaseModel):
    brand: str = ""
    name: str = ""
    category: str = ""
    color: str = ""
    price: str = "Hubungi Admin"
    size: str = ""
    coverage: str = ""
    tiles_per_m2: str = Field("", alias="tilesPerM2")
    description: str = ""
    image: str = ""
    active: bool = True


class ProductOut(ProductIn):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        populate_by_name = True


class SettingIn(BaseModel):
    store_name: str = Field("PD Sentra Atap", alias="storeName")
    whatsapp: str = "6281284665004"
    address: str = ""
    map_embed: str = Field("", alias="mapEmbed")
    contact_headline: str = Field("", alias="contactHeadline")


class SettingOut(SettingIn):
    id: int

    class Config:
        populate_by_name = True


class LeadIn(BaseModel):
    customer_name: str = Field("", alias="customerName")
    customer_whatsapp: str = Field("", alias="customerWhatsapp")
    project_location: str = Field("", alias="projectLocation")
    product_id: Optional[int] = Field(None, alias="productId")
    area: str = ""
    need_type: str = Field("", alias="needType")
    urgency: str = ""
    attachment_name: str = Field("", alias="attachmentName")
    notes: str = ""
    message: str = ""


class LeadPatch(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None


class LeadOut(LeadIn):
    id: int
    status: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        populate_by_name = True


def db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_token(username: str) -> str:
    payload = {
        "sub": username,
        "exp": datetime.now(timezone.utc) + timedelta(hours=12),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def require_admin(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Missing token")

    token = authorization.split(" ", 1)[1].strip()
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

    if payload.get("sub") != ADMIN_USERNAME:
        raise HTTPException(status_code=403, detail="Forbidden")

    return payload


def product_to_out(p: Product) -> ProductOut:
    return ProductOut(
        id=p.id,
        brand=p.brand,
        name=p.name,
        category=p.category,
        color=p.color or "",
        price=p.price or "Hubungi Admin",
        size=p.size or "",
        coverage=p.coverage or "",
        tilesPerM2=p.tiles_per_m2 or "",
        description=p.description or "",
        image=p.image or "",
        active=p.active,
        created_at=p.created_at,
        updated_at=p.updated_at,
    )


def setting_to_out(s: SiteSetting) -> SettingOut:
    return SettingOut(
        id=s.id,
        storeName=s.store_name,
        whatsapp=s.whatsapp,
        address=s.address,
        mapEmbed=s.map_embed or "",
        contactHeadline=s.contact_headline or "",
    )


def lead_to_out(l: QuoteLead) -> LeadOut:
    return LeadOut(
        id=l.id,
        customerName=l.customer_name,
        customerWhatsapp=l.customer_whatsapp,
        projectLocation=l.project_location or "",
        productId=l.product_id,
        area=l.area or "",
        needType=l.need_type or "",
        urgency=l.urgency or "",
        attachmentName=l.attachment_name or "",
        notes=l.notes or "",
        message=l.message or "",
        status=l.status,
        created_at=l.created_at,
        updated_at=l.updated_at,
    )


def ensure_seed(db: Session):
    setting = db.query(SiteSetting).first()
    if not setting:
        db.add(SiteSetting())
        db.commit()

    count = db.query(Product).count()
    if count == 0:
        products = [
            Product(brand="Kanmuri", name="Genteng Keramik Full Flat", category="Genteng Keramik", color="Natural Red / Brown", price="Hubungi Admin", size="± 31 x 32 cm", coverage="± 14 pcs/m²", tiles_per_m2="14", description="Genteng keramik premium dengan tampilan rapi, kuat, dan cocok untuk hunian modern maupun klasik.", active=True),
            Product(brand="M-Class", name="Genteng Beton Flat Modern", category="Genteng Beton", color="Charcoal / Grey / Brown", price="Hubungi Admin", size="± 33 x 42 cm", coverage="± 10 pcs/m²", tiles_per_m2="10", description="Genteng beton dengan desain flat minimalis, cocok untuk rumah modern dan proyek renovasi.", active=True),
            Product(brand="Sakura Roof", name="Genteng Metal Pasir", category="Genteng Metal", color="Merah / Hitam / Coklat", price="Hubungi Admin", size="Lembar", coverage="Sesuai tipe", tiles_per_m2="", description="Genteng metal ringan dengan lapisan pasir, praktis untuk pemasangan dan cocok untuk berbagai kebutuhan bangunan.", active=True),
            Product(brand="Jatiwangi", name="Genteng Tanah Liat Press", category="Genteng Tanah Liat", color="Natural Terracotta", price="Hubungi Admin", size="Variatif", coverage="± 20 pcs/m²", tiles_per_m2="20", description="Genteng tanah liat klasik dengan karakter natural, ekonomis, dan banyak digunakan untuk rumah tinggal.", active=True),
            Product(brand="Aksesoris Atap", name="Nok Atas / Nok Samping", category="Aksesoris Atap", color="Menyesuaikan genteng", price="Hubungi Admin", size="Sesuai tipe", coverage="Sesuai kebutuhan", tiles_per_m2="", description="Aksesoris pendukung pemasangan genteng agar hasil atap lebih rapi dan kuat.", active=True),
        ]
        db.add_all(products)
        db.commit()


Base.metadata.create_all(bind=engine)
with SessionLocal() as seed_db:
    ensure_seed(seed_db)


app = FastAPI(title=APP_NAME)

if CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

app.mount("/uploads", StaticFiles(directory="/app/uploads"), name="uploads")


@app.get("/api/health")
def health():
    return {"ok": True, "service": APP_NAME, "time": datetime.now(timezone.utc).isoformat()}


@app.post("/api/auth/login", response_model=TokenOut)
def login(payload: LoginIn):
    if payload.username != ADMIN_USERNAME or payload.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Username atau password salah")
    return TokenOut(token=create_token(payload.username))


@app.get("/api/public/settings", response_model=SettingOut)
def public_settings(db: Session = Depends(db_session)):
    setting = db.query(SiteSetting).first()
    if not setting:
        setting = SiteSetting()
        db.add(setting)
        db.commit()
        db.refresh(setting)
    return setting_to_out(setting)


@app.get("/api/public/products", response_model=List[ProductOut])
def public_products(db: Session = Depends(db_session)):
    products = db.query(Product).filter(Product.active == True).order_by(Product.id.desc()).all()
    return [product_to_out(p) for p in products]


@app.post("/api/public/leads", response_model=LeadOut)
def create_public_lead(payload: LeadIn, db: Session = Depends(db_session)):
    lead = QuoteLead(
        customer_name=payload.customer_name,
        customer_whatsapp=payload.customer_whatsapp,
        project_location=payload.project_location,
        product_id=payload.product_id,
        area=payload.area,
        need_type=payload.need_type,
        urgency=payload.urgency,
        attachment_name=payload.attachment_name,
        notes=payload.notes,
        message=payload.message,
        status="Baru",
    )
    db.add(lead)
    db.commit()
    db.refresh(lead)
    return lead_to_out(lead)


@app.get("/api/admin/products", response_model=List[ProductOut])
def admin_products(_: dict = Depends(require_admin), db: Session = Depends(db_session)):
    products = db.query(Product).order_by(Product.id.desc()).all()
    return [product_to_out(p) for p in products]


@app.post("/api/admin/products", response_model=ProductOut)
def create_product(payload: ProductIn, _: dict = Depends(require_admin), db: Session = Depends(db_session)):
    product = Product(
        brand=payload.brand,
        name=payload.name,
        category=payload.category,
        color=payload.color,
        price=payload.price,
        size=payload.size,
        coverage=payload.coverage,
        tiles_per_m2=payload.tiles_per_m2,
        description=payload.description,
        image=payload.image,
        active=payload.active,
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return product_to_out(product)


@app.patch("/api/admin/products/{product_id}", response_model=ProductOut)
def update_product(product_id: int, payload: ProductIn, _: dict = Depends(require_admin), db: Session = Depends(db_session)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    product.brand = payload.brand
    product.name = payload.name
    product.category = payload.category
    product.color = payload.color
    product.price = payload.price
    product.size = payload.size
    product.coverage = payload.coverage
    product.tiles_per_m2 = payload.tiles_per_m2
    product.description = payload.description
    product.image = payload.image
    product.active = payload.active
    product.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(product)
    return product_to_out(product)


@app.delete("/api/admin/products/{product_id}")
def delete_product(product_id: int, _: dict = Depends(require_admin), db: Session = Depends(db_session)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()
    return {"ok": True}


@app.get("/api/admin/settings", response_model=SettingOut)
def admin_settings(_: dict = Depends(require_admin), db: Session = Depends(db_session)):
    setting = db.query(SiteSetting).first()
    if not setting:
        setting = SiteSetting()
        db.add(setting)
        db.commit()
        db.refresh(setting)
    return setting_to_out(setting)


@app.put("/api/admin/settings", response_model=SettingOut)
def update_settings(payload: SettingIn, _: dict = Depends(require_admin), db: Session = Depends(db_session)):
    setting = db.query(SiteSetting).first()
    if not setting:
        setting = SiteSetting()
        db.add(setting)

    setting.store_name = payload.store_name
    setting.whatsapp = payload.whatsapp
    setting.address = payload.address
    setting.map_embed = payload.map_embed
    setting.contact_headline = payload.contact_headline
    setting.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(setting)
    return setting_to_out(setting)


@app.get("/api/admin/leads", response_model=List[LeadOut])
def admin_leads(_: dict = Depends(require_admin), db: Session = Depends(db_session)):
    leads = db.query(QuoteLead).order_by(QuoteLead.id.desc()).all()
    return [lead_to_out(l) for l in leads]


@app.patch("/api/admin/leads/{lead_id}", response_model=LeadOut)
def update_lead(lead_id: int, payload: LeadPatch, _: dict = Depends(require_admin), db: Session = Depends(db_session)):
    lead = db.query(QuoteLead).filter(QuoteLead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    if payload.status is not None:
        lead.status = payload.status
    if payload.notes is not None:
        lead.notes = payload.notes
    lead.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(lead)
    return lead_to_out(lead)


@app.delete("/api/admin/leads/{lead_id}")
def delete_lead(lead_id: int, _: dict = Depends(require_admin), db: Session = Depends(db_session)):
    lead = db.query(QuoteLead).filter(QuoteLead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    db.delete(lead)
    db.commit()
    return {"ok": True}


@app.post("/api/admin/upload")
async def upload_file(file: UploadFile = File(...), _: dict = Depends(require_admin)):
    safe_name = "".join(c for c in file.filename if c.isalnum() or c in ("-", "_", ".", " ")).strip()
    if not safe_name:
        safe_name = "upload.bin"

    stamp = datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S")
    filename = f"{stamp}-{safe_name}"
    path = f"/app/uploads/{filename}"

    with open(path, "wb") as f:
        f.write(await file.read())

    return {"ok": True, "filename": filename, "url": f"/api/uploads/{filename}"}
