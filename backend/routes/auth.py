from flask import Blueprint, request, jsonify
from backend.models import db, User, Patient
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token
from datetime import timedelta
import re

auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/register")
def register():
    data     = request.json or {}
    username = (data.get("username") or "").strip()
    password = (data.get("password") or "").strip()
    confirm  = (data.get("confirm_password") or "").strip()
    email    = (data.get("email")    or "").strip()
    full_name= (data.get("full_name") or "").strip()
    phone    = (data.get("phone")    or "").strip()
    age      = data.get("age")
    gender   = (data.get("gender")   or "").strip()
    blood_group = (data.get("blood_group") or "").strip()


    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400

    if password != confirm:
        return jsonify({"error": "Passwords do not match"}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    if email and not re.match(r"[^@]+@[^@]+\.[^@]+", email):
        return jsonify({"error": "Invalid email address"}), 400

    if User.query.filter_by(username=username).first():
        return jsonify({"error": "Username already exists"}), 400

    if email and User.query.filter_by(email=email).first():
        return jsonify({"error": "Email already registered"}), 400

    try:
        user = User(
            username=username,
            password=generate_password_hash(password),
            role="patient",
            email=email or None,
            contact=phone or None,
        )
        db.session.add(user)
        db.session.flush()

        patient = Patient(
            user_id=user.id,
            age=int(age) if age else None,
            gender=gender or None,
        )
       
        db.session.add(patient)
        db.session.commit()

        return jsonify({"message": "Registered successfully"}), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@auth_bp.post("/login")
def login():
    data     = request.json or {}
    username = (data.get("username") or "").strip()
    password = (data.get("password") or "").strip()

    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400

    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({"error": "User not found"}), 404

    if not check_password_hash(user.password, password):
        return jsonify({"error": "Incorrect password"}), 401

    if user.role == "blacklisted":
        return jsonify({"error": "Your account has been suspended. Contact admin."}), 403

    token = create_access_token(
        identity=str(user.id),
        expires_delta=timedelta(days=1)
    )

    return jsonify({
        "message":  "Login successful",
        "token":    token,
        "role":     user.role,
        "user_id":  user.id,
        "username": user.username,
    }), 200