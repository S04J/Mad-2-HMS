import json
from datetime import timedelta


def cache_set(redis_conn, key, value, expiry=300):
    if redis_conn is None:
        return
    try:
        redis_conn.setex(key, timedelta(seconds=expiry), json.dumps(value))
    except Exception:
        pass


def cache_get(redis_conn, key):
    if redis_conn is None:
        return None
    try:
        data = redis_conn.get(key)
        return json.loads(data) if data else None
    except Exception:
        return None


def cache_invalidate(redis_conn, *keys):
    if redis_conn is None:
        return
    try:
        for key in keys:
            redis_conn.delete(key)
    except Exception:
        pass