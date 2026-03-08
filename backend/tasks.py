from celery import Celery
from flask import Flask
from backend.config import Config
from backend.models import db, User, Doctor, Patient, Appointment, Treatment
from datetime import datetime, timedelta
import csv, os

celery = Celery(
    __name__,
    broker=Config.CELERY_BROKER_URL,
    backend=Config.CELERY_RESULT_BACKEND
)


def make_flask_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    db.init_app(app)
    return app



@celery.task
def send_daily_reminders():
    app = make_flask_app()
    with app.app_context():
        today = datetime.now().strftime("%Y-%m-%d")

        appointments = Appointment.query.filter_by(date=today).all()

        for a in appointments:
            patient = Patient.query.get(a.patient_id)
            user = User.query.get(patient.user_id)

            print(f"[Reminder] Sending reminder to {user.email} for appointment at {a.time}")

        return f"Sent reminders for {len(appointments)} appointments"


@celery.task
def generate_monthly_doctor_report():
    app = make_flask_app()
    with app.app_context():
        month = datetime.now().month
        year = datetime.now().year

        doctors = Doctor.query.all()

        for doc in doctors:
            appts = Appointment.query.filter(
                Appointment.doctor_id == doc.id,
                Appointment.created_at >= datetime(year, month, 1)
            ).all()

            report_html = f"""
            <h1>Doctor Activity Report</h1>
            <h2>{doc.user.username}</h2>
            <h3>Month: {month}/{year}</h3>
            <p>Total Appointments: {len(appts)}</p>
            <hr>
            """

            for a in appts:
                t = Treatment.query.filter_by(appointment_id=a.id).first()

                report_html += f"""
                <p><b>Date:</b> {a.date} | <b>Time:</b> {a.time}</p>
                <p><b>Diagnosis:</b> {t.diagnosis if t else "N/A"}</p>
                <p><b>Prescription:</b> {t.prescription if t else "N/A"}</p>
                <hr>
                """

            filename = f"/mnt/data/doctor_report_{doc.id}_{month}_{year}.html"
            with open(filename, "w") as f:
                f.write(report_html)

            print(f"[Report] Created monthly report for doctor {doc.user.username}")

        return "Monthly reports generated successfully."


@celery.task
def export_patient_csv(patient_id):
    app = make_flask_app()
    with app.app_context():
        patient = Patient.query.get(patient_id)
        user = User.query.get(patient.user_id)

        filename = f"/mnt/data/patient_treatment_{patient_id}.csv"

        with open(filename, mode="w", newline="") as file:
            writer = csv.writer(file)
            writer.writerow(["Date", "Doctor", "Diagnosis", "Prescription", "Status"])

            appointments = Appointment.query.filter_by(patient_id=patient.id).all()

            for a in appointments:
                doctor = Doctor.query.get(a.doctor_id)
                treatment = Treatment.query.filter_by(appointment_id=a.id).first()

                writer.writerow([
                    a.date,
                    doctor.user.username,
                    treatment.diagnosis if treatment else "",
                    treatment.prescription if treatment else "",
                    a.status
                ])

        print(f"[CSV] Export generated for patient {user.username}")

        return filename