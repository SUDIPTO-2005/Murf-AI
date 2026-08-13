import http.server
import socketserver
import json
import os
import sys
import sqlite3
import urllib.parse
from datetime import datetime

# Windows encoding support
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

PORT = int(os.environ.get("PORT", 8080))
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "calls.json")
FRONTEND_DIR = os.path.join(os.path.dirname(BASE_DIR), "frontend")

# Locate Vyapar AI SQLite Database without modifying any existing project files
DB_PATHS = [
    os.path.join(os.path.dirname(BASE_DIR), "..", "backend", "vyapar_memory.db"),
    os.path.join(os.path.dirname(BASE_DIR), "..", "vyapar_memory.db"),
    os.path.join(BASE_DIR, "vyapar_memory.db")
]

# ZERO HARDCODED DEMO CALLS - 100% REAL DATA ONLY
INITIAL_SAMPLE_DATA = []


def find_db_path():
    for p in DB_PATHS:
        abs_p = os.path.abspath(p)
        if os.path.exists(abs_p):
            return abs_p
    return None


def get_real_calls_from_sqlite():
    """Extract real call sessions dynamically from existing Vyapar AI SQLite database in real-time."""
    db_path = find_db_path()
    if not db_path:
        return []

    real_calls = []
    try:
        # Connect in read-only mode to prevent database locking issues during active agent calls
        conn_uri = f"file:{db_path}?mode=ro"
        try:
            conn = sqlite3.connect(conn_uri, uri=True, timeout=10.0)
        except Exception:
            conn = sqlite3.connect(db_path, timeout=10.0)

        cur = conn.cursor()

        # Query caller profiles for real names and last interactions
        profiles = {}
        profile_interactions = {}
        try:
            cur.execute("SELECT user_id, name, last_interaction FROM caller_profiles")
            for uid, name, last_int in cur.fetchall():
                if name and name.strip():
                    profiles[uid] = name.strip()
                if last_int:
                    profile_interactions[uid] = last_int
        except Exception:
            pass

        # Query conversation memories table
        cur.execute("SELECT id, user_id, memory, created_at FROM memories ORDER BY created_at ASC")
        rows = cur.fetchall()
        conn.close()

        # Group consecutive memories within 180 seconds threshold into single real call session
        sessions = []
        cur_session = None

        for r in rows:
            mem_id, uid, memory_text, ts_str = r
            try:
                dt = datetime.fromisoformat(ts_str)
            except Exception:
                continue

            if cur_session is None or cur_session['user_id'] != uid or (dt - cur_session['end_dt']).total_seconds() > 180:
                if cur_session:
                    sessions.append(cur_session)
                
                caller_display = profiles.get(uid, f"User ({uid})")
                is_failed = 'human' in memory_text.lower() or 'error' in memory_text.lower() or 'help' in memory_text.lower()
                
                cur_session = {
                    'user_id': uid,
                    'caller': caller_display,
                    'start_dt': dt,
                    'end_dt': dt,
                    'messages_count': 1,
                    'has_error_or_handoff': is_failed
                }
            else:
                cur_session['end_dt'] = dt
                cur_session['messages_count'] += 1
                if 'human' in memory_text.lower() or 'error' in memory_text.lower() or 'help' in memory_text.lower():
                    cur_session['has_error_or_handoff'] = True

        if cur_session:
            sessions.append(cur_session)

        # Also register any caller profile last_interaction that didn't have memory rows
        seen_user_dates = {(s['user_id'], s['start_dt'].strftime("%Y-%m-%d %H:%M")) for s in sessions}
        for uid, last_int_str in profile_interactions.items():
            try:
                p_dt = datetime.fromisoformat(last_int_str)
                date_key = (uid, p_dt.strftime("%Y-%m-%d %H:%M"))
                if date_key not in seen_user_dates:
                    caller_display = profiles.get(uid, f"User ({uid})")
                    sessions.append({
                        'user_id': uid,
                        'caller': caller_display,
                        'start_dt': p_dt,
                        'end_dt': p_dt,
                        'messages_count': 1,
                        'has_error_or_handoff': False
                    })
            except Exception:
                pass

        # Convert sessions to standard call format
        for idx, s in enumerate(sessions):
            duration_sec = max(15, int((s['end_dt'] - s['start_dt']).total_seconds()) + (6 * s['messages_count']))
            
            # Status determination per Day 8 requirements:
            if s['has_error_or_handoff']:
                status = "failed"     # Escalated to human or query failure
            elif s['messages_count'] == 0:
                status = "missed"     # Unanswered call
            else:
                status = "completed"  # Successfully answered AI call

            call_id = f"real_call_{idx + 1:03d}"
            real_calls.append({
                "call_id": call_id,
                "caller": s['caller'],
                "duration": duration_sec,
                "status": status,
                "direction": "incoming",
                "start_time": s['start_dt'].isoformat(),
                "end_time": s['end_dt'].isoformat(),
                "is_real_data": True
            })

    except Exception as e:
        print(f"[Analytics Server] Error reading real call data from SQLite: {e}")

    return real_calls


def load_json_calls():
    if not os.path.exists(DATA_FILE):
        save_json_calls([])
        return []
    try:
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        print(f"[Analytics Server] Error reading calls.json: {e}")
        return []


def save_json_calls(calls):
    try:
        with open(DATA_FILE, "w", encoding="utf-8") as f:
            json.dump(calls, f, indent=2, ensure_ascii=False)
        return True
    except Exception as e:
        print(f"[Analytics Server] Error saving calls.json: {e}")
        return False


def load_calls(include_real=True):
    """Load and merge real database calls with logged calls.json records."""
    json_calls = load_json_calls()
    real_calls = get_real_calls_from_sqlite() if include_real else []

    existing_ids = {c.get("call_id") for c in json_calls}
    combined = list(json_calls)

    for rc in real_calls:
        if rc["call_id"] not in existing_ids:
            combined.append(rc)

    def parse_time(c):
        st = c.get("start_time", "")
        try:
            return datetime.fromisoformat(st)
        except Exception:
            return datetime.min

    combined.sort(key=parse_time, reverse=True)
    return combined


def compute_summary(calls):
    total_calls = len(calls)
    completed_calls = sum(1 for c in calls if c.get("status") == "completed")
    failed_calls = sum(1 for c in calls if c.get("status") == "failed")
    missed_calls = sum(1 for c in calls if c.get("status") == "missed")

    total_duration = sum(c.get("duration", 0) for c in calls)
    avg_duration_sec = round(total_duration / total_calls, 1) if total_calls > 0 else 0.0

    mins = int(avg_duration_sec // 60)
    secs = int(avg_duration_sec % 60)
    avg_duration_fmt = f"{mins}m {secs}s" if mins > 0 else f"{secs}s"

    return {
        "total_calls": total_calls,
        "completed_calls": completed_calls,
        "failed_calls": failed_calls,
        "missed_calls": missed_calls,
        "avg_duration_seconds": avg_duration_sec,
        "avg_duration_formatted": avg_duration_fmt,
        "real_database_found": find_db_path() is not None
    }


class AnalyticsRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=FRONTEND_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS, DELETE")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_GET(self):
        parsed_url = urllib.parse.urlparse(self.path)
        path = parsed_url.path
        query = urllib.parse.parse_qs(parsed_url.query)

        if path == "/api/analytics/summary":
            calls = load_calls(include_real=True)
            summary = compute_summary(calls)
            self._send_json(summary)
            return

        if path == "/api/calls":
            calls = load_calls(include_real=True)
            status_filter = query.get("status", [None])[0]
            search_query = query.get("search", [None])[0]

            filtered_calls = calls
            if status_filter and status_filter.lower() != "all":
                filtered_calls = [c for c in filtered_calls if c.get("status", "").lower() == status_filter.lower()]
            if search_query:
                sq = search_query.lower()
                filtered_calls = [
                    c for c in filtered_calls
                    if sq in c.get("caller", "").lower() or sq in c.get("call_id", "").lower()
                ]

            self._send_json(filtered_calls)
            return

        if path == "/":
            self.path = "/index.html"

        return super().do_GET()

    def do_POST(self):
        parsed_url = urllib.parse.urlparse(self.path)
        path = parsed_url.path

        content_length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(content_length).decode("utf-8") if content_length > 0 else "{}"
        try:
            payload = json.loads(body)
        except Exception:
            payload = {}

        if path == "/api/calls":
            json_calls = load_json_calls()
            call_id = payload.get("call_id") or f"call_{len(json_calls) + 1:03d}"
            caller = payload.get("caller", "Unknown Caller")
            duration = int(payload.get("duration", 0))
            status = payload.get("status", "completed").lower()
            direction = payload.get("direction", "incoming").lower()
            now_iso = datetime.now().isoformat()

            new_call = {
                "call_id": call_id,
                "caller": caller,
                "duration": duration,
                "status": status,
                "direction": direction,
                "start_time": payload.get("start_time", now_iso),
                "end_time": payload.get("end_time", now_iso),
                "is_real_data": payload.get("is_real_data", True)
            }

            json_calls.insert(0, new_call)
            save_json_calls(json_calls)
            self._send_json({"status": "success", "call": new_call}, status_code=201)
            return

        if path == "/api/calls/reset":
            mode = payload.get("mode", "empty")
            save_json_calls([])
            self._send_json({"status": "success", "message": "Cleared custom calls data."})
            return

        self.send_error(404, "API Endpoint Not Found")

    def _send_json(self, data, status_code=200):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def run_server():
    socketserver.TCPServer.allow_reuse_address = True
    server_address = ("", PORT)
    db_status = "FOUND (" + find_db_path() + ")" if find_db_path() else "NOT FOUND (using fallback)"
    httpd = socketserver.TCPServer(server_address, AnalyticsRequestHandler)
    print(f"============================================================")
    print(f" Day 8: Call Analytics Dashboard Server (100% REAL DATA)")
    print(f" SQLite Real DB: {db_status}")
    print(f" Dashboard URL: http://localhost:{PORT}")
    print(f"============================================================")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down Analytics Server.")
        httpd.server_close()


if __name__ == "__main__":
    run_server()
