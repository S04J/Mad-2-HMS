from flask import Blueprint, request, jsonify
from backend.models import db, Appointment, Doctor, Availability, Treatment, Patient
from backend.utils import role_required
from flask_jwt_extended import jwt_required, get_jwt_identity

doctor_bp = Blueprint("doctor", __name__)


def _get_doctor():
    
    user_id = int(get_jwt_identity())
    return Doctor.query.filter_by(user_id=user_id).first()


#APPOINTMENTS 

@doctor_bp.get("/appointments")
@jwt_required()
@role_required("doctor")
def my_appointments():
    doctor = _get_doctor()
    if not doctor:
        return jsonify([])

    result = []
    for a in Appointment.query.filter_by(doctor_id=doctor.id).order_by(Appointment.id.desc()).all():
        pat = Patient.query.get(a.patient_id)
        t   = Treatment.query.filter_by(appointment_id=a.id).first()
        result.append({
            "appointment_id": a.id,
            "patient":        pat.user.username if pat else "Unknown",
            "date":           a.date,
            "time":           a.time,
            "status":         a.status,
            "diagnosis":      t.diagnosis    if t else "",
            "prescription":   t.prescription if t else "",
            "tests_done":     t.notes        if t else "",
        })
    return jsonify(result)


@doctor_bp.post("/appointment/<int:appt_id>/cancel")
@jwt_required()
@role_required("doctor")
def cancel_appointment(appt_id):
    doctor = _get_doctor()
    appt   = Appointment.query.get(appt_id)
    if not appt or appt.doctor_id != doctor.id:
        return jsonify({"error": "Appointment not found"}), 404
    appt.status = "Cancelled"
    db.session.commit()
    return jsonify({"message": "Appointment cancelled"})


#TREATMENT

@doctor_bp.post("/treatment")
@jwt_required()
@role_required("doctor")
def add_treatment():
    data   = request.json or {}
    appt   = Appointment.query.get(data.get("appointment_id"))
    if not appt:
        return jsonify({"error": "Appointment not found"}), 404

    # Upsert treatment record
    treatment = Treatment.query.filter_by(appointment_id=appt.id).first()
    if treatment:
        treatment.diagnosis    = data.get("diagnosis",    treatment.diagnosis)
        treatment.prescription = data.get("prescription", treatment.prescription)
        treatment.notes        = data.get("notes",        treatment.notes)
    else:
        treatment = Treatment(
            appointment_id=appt.id,
            diagnosis=data.get("diagnosis",    ""),
            prescription=data.get("prescription", ""),
            notes=data.get("notes",        ""),
        )
        db.session.add(treatment)

    appt.status = "Completed"
    db.session.commit()
    return jsonify({"message": "Treatment saved"})


#AVAILABILITY 

@doctor_bp.get("/availability")
@jwt_required()
@role_required("doctor")
def view_availability():
    doctor = _get_doctor()
    if not doctor:
        return jsonify([])

    slots = (Availability.query
             .filter_by(doctor_id=doctor.id)
             .order_by(Availability.date, Availability.time_slot)
             .all())
    return jsonify([{
        "id":     s.id,
        "date":   s.date,
        "time":   s.time_slot,
        "booked": s.is_booked,
    } for s in slots])


@doctor_bp.post("/availability")
@jwt_required()
@role_required("doctor")
def add_availability():
    doctor = _get_doctor()
    if not doctor:
        return jsonify({"error": "Doctor profile not found"}), 404

    data      = request.json or {}
    date      = (data.get("date")      or "").strip()
    time_slot = (data.get("time_slot") or "").strip()

    if not date or not time_slot:
        return jsonify({"error": "date and time_slot are required"}), 400

    # Prevent duplicate
    if Availability.query.filter_by(doctor_id=doctor.id, date=date, time_slot=time_slot).first():
        return jsonify({"error": "Slot already exists"}), 400

    slot = Availability(doctor_id=doctor.id, date=date, time_slot=time_slot)
    db.session.add(slot)
    db.session.commit()
    return jsonify({"message": "Slot added", "id": slot.id}), 201


@doctor_bp.delete("/availability/<int:slot_id>")
@jwt_required()
@role_required("doctor")
def delete_availability(slot_id):
    doctor = _get_doctor()
    slot   = Availability.query.get(slot_id)

    if not slot or slot.doctor_id != doctor.id:
        return jsonify({"error": "Slot not found"}), 404
    if slot.is_booked:
        return jsonify({"error": "Cannot remove a booked slot"}), 400

    db.session.delete(slot)
    db.session.commit()
    return jsonify({"message": "Slot removed"})


#ASSIGNED PATIENTS

@doctor_bp.get("/patients")
@jwt_required()
@role_required("doctor")
def assigned_patients():
    doctor = _get_doctor()
    if not doctor:
        return jsonify([])

    seen, result = set(), []
    for a in Appointment.query.filter_by(doctor_id=doctor.id).all():
        pat = Patient.query.get(a.patient_id)
        if pat and pat.id not in seen:
            seen.add(pat.id)
            result.append({
                "patient_id": pat.id,
                "name":       pat.user.username,
                "email":      pat.user.email or "",
            })
    return jsonify(result)


@doctor_bp.put("/appointment/<int:appt_id>")
@jwt_required()
@role_required("doctor")
def update_appointment(appt_id):
    """Doctor updates the date/time of an appointment."""
    doctor = _get_doctor()
    appt   = Appointment.query.get(appt_id)
    if not appt or appt.doctor_id != doctor.id:
        return jsonify({"error": "Appointment not found"}), 404
    if appt.status in ("Completed", "Cancelled"):
        return jsonify({"error": "Cannot update a completed or cancelled appointment"}), 400

    data = request.json or {}
    if data.get("date"):  appt.date = data["date"].strip()
    if data.get("time"):  appt.time = data["time"].strip()
    db.session.commit()
    return jsonify({"message": "Appointment updated"})