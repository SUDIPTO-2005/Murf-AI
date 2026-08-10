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

    # Day 5: Products and Stock Inventory table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS inventory (
        product_id TEXT PRIMARY KEY,
        item_name_hi TEXT NOT NULL,
        item_name_en TEXT NOT NULL,
        category TEXT NOT NULL,
        price_per_unit REAL NOT NULL,
        unit TEXT NOT NULL,
        stock_quantity INTEGER NOT NULL,
        store_name TEXT NOT NULL,
        last_updated TEXT NOT NULL
    )
    """)

    # Seed initial inventory if table is empty
    cursor.execute("SELECT COUNT(*) FROM inventory")
    if cursor.fetchone()[0] == 0:
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M")
        sample_items = [
            ("P101", "आटा (Atta)", "Wheat Flour", "Grocery", 45.0, "kg", 50, "गुप्ता किराना स्टोर", now_str),
            ("P102", "चीनी (Sugar)", "Sugar", "Grocery", 42.0, "kg", 30, "गुप्ता किराना स्टोर", now_str),
            ("P103", "बास्मती चावल (Basmati Rice)", "Basmati Rice", "Grocery", 90.0, "kg", 20, "गुप्ता किराना स्टोर", now_str),
            ("P104", "अरहर दाल (Arhar Dal)", "Toor Dal", "Grocery", 140.0, "kg", 15, "गुप्ता किराना स्टोर", now_str),
            ("P105", "सरसों तेल (Mustard Oil)", "Mustard Oil", "Oil", 165.0, "liter", 25, "गुप्ता किराना स्टोर", now_str),
            ("P106", "अमूल दूध (Amul Milk)", "Milk 1L", "Dairy", 54.0, "packet", 25, "अमूल डेयरी पॉइंट", now_str),
            ("P107", "टाटा नमक (Tata Salt)", "Salt 1kg", "Grocery", 28.0, "packet", 40, "गुप्ता किराना स्टोर", now_str),
        ]
        cursor.executemany("""
            INSERT INTO inventory (product_id, item_name_hi, item_name_en, category, price_per_unit, unit, stock_quantity, store_name, last_updated)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, sample_items)

    conn.commit()
    conn.close()


def query_inventory(item_query: str):
    """Query inventory by product name or category. Returns matching products and freshness timestamp."""
    initialize_memory()
    if not item_query:
        return {"status": "error", "message": "No search query provided."}

    import re
    raw_query = item_query.strip().lower()

    # Clean out numbers, units, and filler words like "5kg", "10 kilo", "rate", "bhav", etc.
    cleaned_query = re.sub(r'\b\d+(\s*(kg|kilo|g|gram|liter|litre|l|pack|packet|ml))?\b', '', raw_query, flags=re.IGNORECASE)
    cleaned_query = re.sub(r'\b(kg|kilo|gram|liter|litre|pack|packet|rate|bhav|bhao|daam|price|rs|रुपये|भाव|दाम|कीमत)\b', '', cleaned_query, flags=re.IGNORECASE).strip()

    # Common transliteration & synonym aliases for local commerce
    aliases = {
        "wheat": "आटा", "gehun": "आटा", "gehu": "आटा", "atta": "आटा", "aata": "आटा", "aatta": "आटा", "ata": "आटा", "flour": "आटा",
        "sugar": "चीनी", "chini": "चीनी", "cheeni": "चीनी",
        "rice": "चावल", "chawal": "चावल", "chawl": "चावल", "basmati": "चावल",
        "dal": "दाल", "arhar": "दाल", "toor": "दाल", "daal": "दाल",
        "milk": "दूध", "doodh": "दूध", "dudh": "दूध", "amul": "दूध",
        "oil": "तेल", "mustard": "तेल", "sarson": "तेल", "tel": "तेल",
        "salt": "नमक", "namak": "नमक", "tata": "नमक",
    }

    search_terms = []
    if cleaned_query:
        search_terms.append(cleaned_query)
    if raw_query not in search_terms:
        search_terms.append(raw_query)

    for word in (cleaned_query + " " + raw_query).split():
        w = word.strip().lower()
        if w in aliases and aliases[w] not in search_terms:
            search_terms.append(aliases[w])
        elif len(w) >= 3 and w not in search_terms:
            search_terms.append(w)

    conn = get_connection()
    cursor = conn.cursor()

    rows = []
    for term in search_terms:
        like_pattern = f"%{term}%"
        cursor.execute("""
            SELECT product_id, item_name_hi, item_name_en, category, price_per_unit, unit, stock_quantity, store_name, last_updated
            FROM inventory
            WHERE LOWER(item_name_hi) LIKE ? OR LOWER(item_name_en) LIKE ? OR LOWER(category) LIKE ?
        """, (like_pattern, like_pattern, like_pattern))
        res = cursor.fetchall()
        for r in res:
            if r not in rows:
                rows.append(r)

    conn.close()

    if not rows:
        return {
            "status": "not_found",
            "message": f"उत्पाद '{item_query}' वर्तमान स्टॉक सूची में नहीं मिला।",
            "searched_query": item_query,
            "data_as_of": datetime.now().strftime("%d %B %Y, %I:%M %p")
        }

    results = []
    for r in rows:
        results.append({
            "product_id": r[0],
            "item_name_hi": r[1],
            "item_name_en": r[2],
            "category": r[3],
            "price_per_unit": r[4],
            "unit": r[5],
            "stock_quantity": r[6],
            "in_stock": r[6] > 0,
            "store_name": r[7],
            "last_updated": r[8]
        })

    return {
        "status": "success",
        "count": len(results),
        "products": results,
        "data_as_of": datetime.now().strftime("%d %B %Y, %I:%M %p")
    }


def calculate_cart_total(item_requests: list, delivery_fee: float = 20.0):
    """Calculate order subtotal, delivery fee, and grand total."""
    initialize_memory()
    subtotal = 0.0
    line_items = []

    conn = get_connection()
    cursor = conn.cursor()

    aliases = {
        "wheat": "आटा", "gehun": "आटा", "gehu": "आटा", "atta": "आटा", "aata": "आटा", "aatta": "आटा", "ata": "आटा", "flour": "आटा",
        "sugar": "चीनी", "chini": "चीनी", "cheeni": "चीनी",
        "rice": "चावल", "chawal": "चावल", "chawl": "चावल", "basmati": "चावल",
        "dal": "दाल", "arhar": "दाल", "toor": "दाल", "daal": "दाल",
        "milk": "दूध", "doodh": "दूध", "dudh": "दूध", "amul": "दूध",
        "oil": "तेल", "mustard": "तेल", "sarson": "तेल", "tel": "तेल",
        "salt": "नमक", "namak": "नमक", "tata": "नमक",
    }

    for req in item_requests:
        name = req.get("name", "")
        qty = float(req.get("quantity", 1))

        raw_name = name.strip().lower()
        search_terms = [raw_name]
        for key, mapped in aliases.items():
            if key in raw_name and mapped not in search_terms:
                search_terms.append(mapped)

        row = None
        for term in search_terms:
            search_term = f"%{term}%"
            cursor.execute("""
                SELECT item_name_hi, price_per_unit, unit, stock_quantity
                FROM inventory
                WHERE LOWER(item_name_hi) LIKE ? OR LOWER(item_name_en) LIKE ?
                LIMIT 1
            """, (search_term, search_term))
            row = cursor.fetchone()
            if row:
                break
        if row:
            item_price = row[1]
            item_total = item_price * qty
            subtotal += item_total
            line_items.append({
                "item_name": row[0],
                "quantity": qty,
                "unit": row[2],
                "unit_price": item_price,
                "line_total": item_total,
                "in_stock": row[3] >= qty
            })
        else:
            line_items.append({
                "item_name": name,
                "quantity": qty,
                "error": "Item price not found in catalog"
            })

    conn.close()

    total = subtotal + (delivery_fee if subtotal > 0 else 0.0)

    return {
        "status": "success",
        "line_items": line_items,
        "subtotal": subtotal,
        "delivery_fee": delivery_fee if subtotal > 0 else 0.0,
        "grand_total": total,
        "computed_at": datetime.now().strftime("%d %B %Y, %I:%M %p")
    }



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