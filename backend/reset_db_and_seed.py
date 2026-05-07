from database import engine, Base, seed_data, SessionLocal
import models
from create_admin import create_admin

def reset_db():
    print("▶ Dropping all tables...")
    Base.metadata.drop_all(bind=engine)
    print("▶ Creating all tables...")
    Base.metadata.create_all(bind=engine)
    print("▶ Seeding data...")
    seed_data()
    print("▶ Creating admin user...")
    create_admin()
    print("✅ Database reset and seeded successfully!")

if __name__ == "__main__":
    reset_db()
