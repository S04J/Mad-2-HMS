from flask_jwt_extended import get_jwt_identity
from functools import wraps
from flask import jsonify
from backend.models import User


def role_required(role_name):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            raw_id = get_jwt_identity()
            if not raw_id:
                return jsonify({"error": "Unauthorized"}), 401

            user = User.query.get(int(raw_id))
            if not user or user.role != role_name:
                return jsonify({"error": "Forbidden — wrong role"}), 403

            return fn(*args, **kwargs)
        return wrapper
    return decorator