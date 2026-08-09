import json
import sqlite3
from datetime import datetime
from memory import initialize_memory, save_caller_profile

initialize_memory()
save_caller_profile(
    user_id="sudipto_user_001",
    name="सुदीप्तो",
    language_preference="Hindi",
    facts={"preferred_name": "Sudipto", "consent_granted": True},
    consent_given=True
)

print("Successfully seeded Sudipto profile in vyapar_memory.db!")
