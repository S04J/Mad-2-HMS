import csv
import io
from flask import Blueprint, request, jsonify, current_app, make_response
from backend.models import db, Doctor, Appointment, Availability, Patient, Treatment
from backend.utils import role_required
from backend.cache import cache_get, cache_set
from flask_jwt_extended import jwt_required, get_jwt_identity

patient_bp = Blueprint("patient", __name__)


def _get_patient():
    user_id = int(get_jwt_identity())
    return Patient.query.filter_by(user_id=user_id).first()


#DOCTORS 

@patient_bp.get("/doctors/all")
@jwt_required()
@role_required("patient")
def all_doctors():
    """Cached list of all doctors for the patient dashboard."""
    key    = "all_doctors_cache"
    cached = cache_get(current_app.redis_cache, key)
    if cached is not None:
        return jsonify(cached)

    data = [{
        "id":             d.id,
        "name":           d.user.username,
        "specialization": d.specialization or "",
        "experience":     d.experience     or 0,
    } for d in Doctor.query.all()]

    cache_set(current_app.redis_cache, key, data, expiry=120)
    return jsonify(data)


@patient_bp.get("/doctors")
@jwt_required()
@role_required("patient")
def search_doctors():
    spec    = request.args.get("specialization", "")
    doctors = Doctor.query.filter(Doctor.specialization.ilike(f"%{spec}%")).all()
    return jsonify([{
        "id":             d.id,
        "name":           d.user.username,
        "specialization": d.specialization or "",
        "experience":     d.experience or 0,
    } for d in doctors])


#DOCTOR AVAILABILITY 

@patient_bp.get("/doctors/<int:doctor_id>/availability")
@jwt_required()
@role_required("patient")
def doctor_availability(doctor_id):
    """Return only free (not booked) slots for a specific doctor."""
    slots = (Availability.query
             .filter_by(doctor_id=doctor_id, is_booked=False)
             .order_by(Availability.date, Availability.time_slot)
             .all())
    return jsonify([{
        "id":   s.id,
        "date": s.date,
        "time": s.time_slot,
    } for s in slots])


#APPOINTMENTS 

@patient_bp.post("/appointment")
@jwt_required()
@role_required("patient")
def book_appointment():
    patient = _get_patient()
    if not patient:
        return jsonify({"error": "Patient profile not found"}), 404

    data      = request.json or {}
    doctor_id = data.get("doctor_id")
    slot_id   = data.get("slot_id")
    date      = (data.get("date") or "").strip()
    time      = (data.get("time") or "").strip()

    if not doctor_id or not date or not time:
        return jsonify({"error": "doctor_id, date and time are required"}), 400

    if Appointment.query.filter_by(doctor_id=doctor_id, date=date, time=time).first():
        return jsonify({"error": "That slot is already booked"}), 400

    try:
        appt = Appointment(patient_id=patient.id, doctor_id=doctor_id, date=date, time=time)
        db.session.add(appt)

        if slot_id:
            slot = Availability.query.get(int(slot_id))
            if slot:
                slot.is_booked = True

        db.session.commit()
        return jsonify({"message": "Appointment booked successfully"}), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@patient_bp.post("/appointment/<int:appt_id>/cancel")
@jwt_required()
@role_required("patient")
def cancel_appointment(appt_id):
    patient = _get_patient()
    appt    = Appointment.query.get(appt_id)

    if not appt or appt.patient_id != patient.id:
        return jsonify({"error": "Appointment not found"}), 404
    if appt.status == "Completed":
        return jsonify({"error": "Cannot cancel a completed appointment"}), 400

    
    slot = (Availability.query
            .filter_by(doctor_id=appt.doctor_id, date=appt.date, time_slot=appt.time)
            .first())
    if slot:
        slot.is_booked = False

    appt.status = "Cancelled"
    db.session.commit()
    return jsonify({"message": "Appointment cancelled"})


#HISTORY 

@patient_bp.get("/history")
@jwt_required()
@role_required("patient")
def history():
    patient = _get_patient()
    if not patient:
        return jsonify([])

    data = []
    for a in Appointment.query.filter_by(patient_id=patient.id).order_by(Appointment.id.desc()).all():
        doc = Doctor.query.get(a.doctor_id)
        t   = Treatment.query.filter_by(appointment_id=a.id).first()
        data.append({
            "appointment_id": a.id,
            "date":           a.date,
            "time":           a.time,
            "doctor":         doc.user.username if doc else "Unknown",
            "status":         a.status,
            "visit_type":     "In-person",
            "tests_done":     t.notes        if t else "",
            "diagnosis":      t.diagnosis    if t else "",
            "prescription":   t.prescription if t else "",
        })
    return jsonify(data)


#CSV EXPORT

@patient_bp.get("/export/csv")
@jwt_required()
@role_required("patient")
def export_csv():
    patient = _get_patient()
    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Visit No.", "Date", "Time", "Doctor", "Visit Type",
                     "Tests Done", "Diagnosis", "Prescription", "Status"])

    for i, a in enumerate(Appointment.query.filter_by(patient_id=patient.id).all(), 1):
        doc = Doctor.query.get(a.doctor_id)
        t   = Treatment.query.filter_by(appointment_id=a.id).first()
        writer.writerow([
            i, a.date, a.time,
            doc.user.username if doc else "",
            "In-person",
            t.notes        if t else "",
            t.diagnosis    if t else "",
            t.prescription if t else "",
            a.status,
        ])

    resp = make_response(output.getvalue())
    resp.headers["Content-Disposition"] = f"attachment; filename=history_{patient.id}.csv"
    resp.headers["Content-Type"] = "text/csv"
    return resp