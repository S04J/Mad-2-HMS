from flask import Blueprint, request, jsonify, current_app
from backend.models import db, User, Doctor, Appointment, Patient
from backend.utils import role_required
from backend.cache import cache_get, cache_set, cache_invalidate
from flask_jwt_extended import jwt_required
from werkzeug.security import generate_password_hash

admin_bp = Blueprint("admin", __name__)


#DOCTORS

@admin_bp.get("/doctors")
@jwt_required()
@role_required("admin")
def get_doctors():
    doctors = Doctor.query.all()
    return jsonify([{
        "doctor_id":      d.id,
        "name":           d.user.username,
        "email":          d.user.email or "",
        "specialization": d.specialization or "",
        "experience":     d.experience or 0,
        "blacklisted":    d.user.role == "blacklisted",
    } for d in doctors])


@admin_bp.post("/doctor")
@jwt_required()
@role_required("admin")
def add_doctor():
    data           = request.json or {}
    username       = (data.get("username")       or "").strip()
    password       = (data.get("password")       or "").strip()
    specialization = (data.get("specialization") or "").strip()
    email          = (data.get("email")          or "").strip()
    experience     = int(data.get("experience")  or 0)

    if not username or not password or not specialization:
        return jsonify({"error": "Username, password and specialization are required"}), 400

    if User.query.filter_by(username=username).first():
        return jsonify({"error": f"Username '{username}' already taken"}), 400

    try:
        user = User(
            username=username,
            password=generate_password_hash(password),
            role="doctor",
            email=email or None,
        )
        db.session.add(user)
        db.session.flush()

        doctor = Doctor(user_id=user.id, specialization=specialization, experience=experience)
        db.session.add(doctor)
        db.session.commit()

        cache_invalidate(current_app.redis_cache, "all_doctors_cache")
        return jsonify({"message": "Doctor added successfully"}), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@admin_bp.put("/doctor/<int:doctor_id>")
@jwt_required()
@role_required("admin")
def edit_doctor(doctor_id):
    doc = Doctor.query.get(doctor_id)
    if not doc:
        return jsonify({"error": "Doctor not found"}), 404

    data = request.json or {}
    if data.get("specialization"):
        doc.specialization = data["specialization"].strip()
    if data.get("experience") is not None:
        doc.experience = int(data["experience"])
    if data.get("email"):
        doc.user.email = data["email"].strip()

    db.session.commit()
    cache_invalidate(current_app.redis_cache, "all_doctors_cache")
    return jsonify({"message": "Doctor updated"})


@admin_bp.delete("/doctor/<int:doctor_id>")
@jwt_required()
@role_required("admin")
def delete_doctor(doctor_id):
    doc = Doctor.query.get(doctor_id)
    if not doc:
        return jsonify({"error": "Doctor not found"}), 404

    try:
        user_id = doc.user_id
        db.session.delete(doc)
        db.session.flush()
        user = User.query.get(user_id)
        if user:
            db.session.delete(user)
        db.session.commit()

        cache_invalidate(current_app.redis_cache, "all_doctors_cache")
        return jsonify({"message": "Doctor removed"}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@admin_bp.post("/doctor/<int:doctor_id>/blacklist")
@jwt_required()
@role_required("admin")
def blacklist_doctor(doctor_id):
    doc = Doctor.query.get(doctor_id)
    if not doc:
        return jsonify({"error": "Doctor not found"}), 404
    doc.user.role = "blacklisted"
    db.session.commit()
    return jsonify({"message": "Doctor blacklisted"})


#PATIENTS 
@admin_bp.get("/patients")
@jwt_required()
@role_required("admin")
def get_patients():
    key    = "patients_cached"
    cached = cache_get(current_app.redis_cache, key)
    if cached is not None:
        return jsonify(cached)

    patients = Patient.query.all()
    data = [{
        "id":          p.id,
        "name":        p.user.username,
        "email":       p.user.email   or "",
        "gender":      p.gender       or "",
        "age":         p.age          or "",
        "contact":     p.user.contact or "",
        "blacklisted": p.user.role == "blacklisted",
    } for p in patients]

    cache_set(current_app.redis_cache, key, data, expiry=120)
    return jsonify(data)


@admin_bp.post("/patient/<int:patient_id>/blacklist")
@jwt_required()
@role_required("admin")
def blacklist_patient(patient_id):
    pat = Patient.query.get(patient_id)
    if not pat:
        return jsonify({"error": "Patient not found"}), 404
    pat.user.role = "blacklisted"
    db.session.commit()
    cache_invalidate(current_app.redis_cache, "patients_cached")
    return jsonify({"message": "Patient blacklisted"})


#APPOINTMENTS 

@admin_bp.get("/appointments")
@jwt_required()
@role_required("admin")
def admin_appointments():
    result = []
    for a in Appointment.query.order_by(Appointment.id.desc()).all():
        doc = Doctor.query.get(a.doctor_id)
        pat = Patient.query.get(a.patient_id)
        result.append({
            "appointment_id": a.id,
            "doctor":  doc.user.username if doc else "Unknown",
            "patient": pat.user.username if pat else "Unknown",
            "date":    a.date,
            "time":    a.time,
            "status":  a.status,
        })
    return jsonify(result)


#STATS

@admin_bp.get("/stats")
@jwt_required()
@role_required("admin")
def stats():
    key    = "admin_stats_cache"
    cached = cache_get(current_app.redis_cache, key)
    if cached is not None:
        return jsonify(cached)

    data = {
        "total_doctors":      Doctor.query.count(),
        "total_patients":     Patient.query.count(),
        "total_appointments": Appointment.query.count(),
    }
    cache_set(current_app.redis_cache, key, data, expiry=60)
    return jsonify(data)


#SEARCH

@admin_bp.get("/search")
@jwt_required()
@role_required("admin")
def search():
    q        = request.args.get("q", "").strip()
    doctors  = Doctor.query.join(User).filter(User.username.ilike(f"%{q}%")).all()
    patients = Patient.query.join(User).filter(User.username.ilike(f"%{q}%")).all()
    return jsonify({
        "doctors":  [{"id": d.id, "name": d.user.username, "specialization": d.specialization} for d in doctors],
        "patients": [{"id": p.id, "name": p.user.username} for p in patients],
    })


#UNBLOCK 

@admin_bp.post("/doctor/<int:doctor_id>/unblock")
@jwt_required()
@role_required("admin")
def unblock_doctor(doctor_id):
    doc = Doctor.query.get(doctor_id)
    if not doc:
        return jsonify({"error": "Doctor not found"}), 404
    if doc.user.role != "blacklisted":
        return jsonify({"error": "Doctor is not blacklisted"}), 400
    doc.user.role = "doctor"
    db.session.commit()
    return jsonify({"message": "Doctor unblocked successfully"})


@admin_bp.post("/patient/<int:patient_id>/unblock")
@jwt_required()
@role_required("admin")
def unblock_patient(patient_id):
    pat = Patient.query.get(patient_id)
    if not pat:
        return jsonify({"error": "Patient not found"}), 404
    if pat.user.role != "blacklisted":
        return jsonify({"error": "Patient is not blacklisted"}), 400
    pat.user.role = "patient"
    db.session.commit()
    cache_invalidate(current_app.redis_cache, "patients_cached")
    return jsonify({"message": "Patient unblocked successfully"})