import sys, os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app.core.database import SessionLocal
from app.models.models import User
from app.core.security import hash_password

def seed_roles():
    db = SessionLocal()
    try:
        users_to_seed = [
            ("citizen", "citizen@vita.org", "citizen123", "Public Community Observer", "PUBLIC_USER"),
            ("reporter", "reporter@vita.org", "reporter123", "Disaster Field Reporter", "REPORTER"),
            ("admin", "admin@climate.gov.in", "admin123", "Lead Climate Administrator", "ADMINISTRATOR")
        ]
        for username, email, pwd, name, role in users_to_seed:
            user = db.query(User).filter((User.username == username) | (User.email == email)).first()
            if not user:
                user = User(
                    username=username,
                    email=email,
                    hashed_password=hash_password(pwd),
                    full_name=name,
                    role=role,
                    is_active=True
                )
                db.add(user)
            else:
                user.hashed_password = hash_password(pwd)
                user.role = role
                user.full_name = name
                user.is_active = True
        db.commit()
        print("Users successfully synchronized:", [(u.username, u.role, u.email) for u in db.query(User).all()])
    finally:
        db.close()

if __name__ == "__main__":
    seed_roles()
