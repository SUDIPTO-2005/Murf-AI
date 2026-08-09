import sqlite3
import json
from datetime import datetime

DB_NAME = "vyapar_memory.db"


def get_connection():
    return sqlite3.connect(DB_NAME)


def initialize_memory():
    conn = get_connection()
    cursor = conn.cursor()

    # Step 1 & Step 2: Caller facts & profile table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS caller_profiles (
        user_id TEXT PRIMARY KEY,
        name TEXT,
        language_preference TEXT,
        facts TEXT,
        consent_given INTEGER DEFAULT 0,
        last_interaction TEXT
    )
    """)

    # Sequential conversation memory table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS memories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        memory TEXT NOT NULL,
        created_at TEXT NOT NULL
    )
    """)

    conn.commit()
    conn.close()


def get_caller_profile(user_id: str = None, name: str = None):
    """Retrieve structured caller profile from SQLite database by user_id or name."""
    initialize_memory()
    if not user_id and not name:
        return None

    conn = get_connection()
    cursor = conn.cursor()

    row = None
    if user_id:
        cursor.execute("""
            SELECT user_id, name, language_preference, facts, consent_given, last_interaction
            FROM caller_profiles
            WHERE user_id = ? AND consent_given = 1 AND name IS NOT NULL AND name != ''
        """, (user_id,))
        row = cursor.fetchone()

    if not row and name:
        cursor.execute("""
            SELECT user_id, name, language_preference, facts, consent_given, last_interaction
            FROM caller_profiles
            WHERE LOWER(name) = LOWER(?) AND consent_given = 1
        """, (name,))
        row = cursor.fetchone()

    if not row:
        cursor.execute("""
            SELECT user_id, name, language_preference, facts, consent_given, last_interaction
            FROM caller_profiles
            WHERE consent_given = 1 AND name IS NOT NULL AND name != ''
            ORDER BY datetime(last_interaction) DESC
            LIMIT 1
        """)
        row = cursor.fetchone()

    conn.close()

    if not row:
        return None

    facts_dict = {}
    if row[3]:
        try:
            facts_dict = json.loads(row[3])
        except Exception:
            facts_dict = {}

    return {
        "user_id": row[0],
        "name": row[1],
        "language_preference": row[2] or "Hindi",
        "facts": facts_dict,
        "consent_given": bool(row[4]),
        "last_interaction": row[5]
    }


def save_caller_profile(user_id: str, name: str = None, language_preference: str = None, facts: dict = None, consent_given: bool = True):
    """Save or update structured caller profile in SQLite database if consent is given."""
    initialize_memory()
    if not consent_given:
        print(f"[Memory] Consent not given by {user_id}. Skipping save.")
        return False

    conn = get_connection()
    cursor = conn.cursor()

    existing = get_caller_profile(user_id)
    now_iso = datetime.now().isoformat()

    merged_name = name if name is not None else (existing["name"] if existing else None)
    merged_lang = language_preference if language_preference is not None else (existing["language_preference"] if existing else "Hindi")
    
    merged_facts = existing["facts"] if existing and existing.get("facts") else {}
    if facts:
        merged_facts.update(facts)

    facts_json_str = json.dumps(merged_facts, ensure_ascii=False)

    cursor.execute("""
        INSERT INTO caller_profiles (user_id, name, language_preference, facts, consent_given, last_interaction)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET
            name = excluded.name,
            language_preference = excluded.language_preference,
            facts = excluded.facts,
            consent_given = excluded.consent_given,
            last_interaction = excluded.last_interaction
    """, (user_id, merged_name, merged_lang, facts_json_str, 1 if consent_given else 0, now_iso))

    conn.commit()
    try:
        print(f"[Memory] Successfully saved caller profile for user_id={user_id}, name={merged_name}")
    except Exception:
        print(f"[Memory] Successfully saved caller profile for user_id={user_id}")
    return True


def save_memory(user_id, memory):
    initialize_memory()
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO memories (user_id, memory, created_at)
        VALUES (?, ?, ?)
    """, (user_id, memory, datetime.now().isoformat()))

    conn.commit()
    conn.close()


def get_memory(user_id):
    initialize_memory()
    if not user_id:
        return None

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT memory FROM memories
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 10
    """, (user_id,))

    rows = cursor.fetchall()
    conn.close()

    if not rows:
        return None

    memories = [r[0] for r in rows]
    return "\n".join(memories)