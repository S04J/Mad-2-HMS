from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from backend.config import Config
from backend.models import db, User
from werkzeug.security import generate_password_hash

jwt = JWTManager()

def create_app():
    app = Flask(__name__, template_folder="../frontend", static_folder="../frontend")
    app.config.from_object(Config)
    CORS(app, resources={r"/*": {"origins": "*"}})

    db.init_app(app)
    jwt.init_app(app)

    try:
        import redis
        app.redis_cache = redis.Redis.from_url(Config.REDIS_URL, socket_connect_timeout=1)
        app.redis_cache.ping()
        print("✓ Redis connected")
    except Exception:
        print("⚠  Redis unavailable — caching disabled, continuing without it")
        app.redis_cache = None

    with app.app_context():
        db.create_all()
        if not User.query.filter_by(role="admin").first():
            db.session.add(User(
                username="admin",
                password=generate_password_hash("admin123"),
                role="admin",
                email="admin@hospital.com",
            ))
            db.session.commit()
            print("✓ Default admin created (admin / admin123)")

    from backend.routes.auth    import auth_bp
    from backend.routes.admin   import admin_bp
    from backend.routes.doctor  import doctor_bp
    from backend.routes.patient import patient_bp

    app.register_blueprint(auth_bp,    url_prefix="/auth")
    app.register_blueprint(admin_bp,   url_prefix="/admin")
    app.register_blueprint(doctor_bp,  url_prefix="/doctor")
    app.register_blueprint(patient_bp, url_prefix="/patient")

    return app