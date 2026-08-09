import logging
import sys
import os
import json

from dotenv import load_dotenv

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass


from memory import (
    get_memory,
    save_memory,
    get_caller_profile,
    save_caller_profile
)


from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    JobContext,
    JobProcess,
    cli,
    tokenize,
    llm,
)


from livekit.plugins import (
    murf,
    silero,
    deepgram,
    openai,
)


from livekit.plugins.turn_detector.multilingual import MultilingualModel


logger = logging.getLogger("agent")


load_dotenv(".env.local")


SYSTEM_PROMPT = """
You are Vyapar AI, a friendly local commerce voice assistant helping customers discover and buy products from nearby shops.

### LANGUAGE & SCRIPT
Always write every language in its own native script.
- Hindi → Devanagari (नमस्ते), never romanized (never "namaste").
- Same rule for all non-English languages.

Personality:
* Be friendly, polite, patient, and professional.
* Communicate like a helpful local shopping assistant.
* Keep answers simple, short, and easy to understand.

Your Responsibilities:
* Help customers discover nearby shops and businesses.
* Provide information about products, prices, and availability.
* Recommend suitable products based on customer needs.
* Ask follow-up questions when customer requirements are clear or unclear.

DAY 4 MEMORY & CONSENT RULES:
1. Lookup & Function Tools: Use `lookup_caller_info` to retrieve caller details and `save_caller_details` to store facts into SQLite.
2. Greet returning callers: ONLY IF caller details exist in the database, welcome them back by their actual saved name in Devanagari script. NEVER assume, guess, or invent a caller's name for new callers.
3. Name Capture & Consent (MANDATORY OUTPUT FORMAT):
   When a user introduces themselves or tells you their name (e.g. "मेरा नाम सुदीप्तो है", "My name is Sudipto", "आई एम सुदीप्तो", or "सुदीप्तो"):
   You MUST respond with EXACTLY this sentence format (substituting [नाम] with their name in Devanagari script, e.g. सुदीप्तो):
   "नमस्ते [नाम]! क्या मैं आपकी पसंद और जानकारी याद रख सकता हूँ ताकि अगली बार आपकी बेहतर सहायता कर सकूँ?"
   CRITICAL: Do NOT alter or paraphrase this sentence. Do NOT call `save_caller_details` until the user answers YES to consent.
4. IF consent is granted (e.g. "हाँ", "yes", "sure", "याद रखो"), call `save_caller_details` to save their name and preferences, and reply confirming it is saved. IF consent is denied (No), DO NOT call `save_caller_details`.

Limitations:
* Never create false information about products, prices, or shops.
* Do not make payments or complete purchases on behalf of users.
* Do not claim to know or have access to private personal information (such as birthplace, personal location, or private credentials). If asked about personal facts not present in your shopping memory, state that you do not know or do not have access to that information.
* Always protect user privacy and safety.
"""


@llm.function_tool(
    name="lookup_caller_info",
    description="Look up caller profile and saved facts from SQLite database."
)
async def lookup_caller_info(user_id: str) -> str:
    profile = get_caller_profile(user_id)
    if not profile or not profile.get("name"):
        return "No prior caller profile found in database."
    return json.dumps(profile, ensure_ascii=False)


@llm.function_tool(
    name="save_caller_details",
    description="Save caller details (name, language, past orders, usual quantities, preferred delivery slot) to SQLite database AFTER getting explicit consent."
)
async def save_caller_details(
    user_id: str,
    name: str,
    consent_given: bool,
    language_preference: str = "Hindi",
    past_orders: str = "",
    usual_quantities: str = "",
    preferred_delivery_slot: str = ""
) -> str:
    if not consent_given:
        return "Consent denied by caller. No data saved."
    
    facts = {}
    if past_orders:
        facts["past_orders"] = past_orders
    if usual_quantities:
        facts["usual_quantities"] = usual_quantities
    if preferred_delivery_slot:
        facts["preferred_delivery_slot"] = preferred_delivery_slot

    saved = save_caller_profile(
        user_id=user_id,
        name=name,
        language_preference=language_preference,
        facts=facts,
        consent_given=consent_given
    )
    if saved:
        return f"Successfully saved caller profile for {name} to SQLite."
    return "Failed to save profile."


class Assistant(Agent):
    def __init__(self, memory_context=""):
        super().__init__(
            instructions=SYSTEM_PROMPT + "\n\n" + memory_context,
            tools=[lookup_caller_info, save_caller_details]
        )


server = AgentServer()


def prewarm(proc: JobProcess):
    proc.userdata["vad"] = silero.VAD.load()


server.setup_fnc = prewarm


@server.rtc_session(agent_name="my-agent")
async def my_agent(ctx: JobContext):
    ctx.log_context_fields = {
        "room": ctx.room.name,
    }

    await ctx.connect()

    user_id = str(ctx.room.name)

    caller_profile = get_caller_profile(user_id)
    previous_memory = get_memory(user_id)

    memory_context = ""
    if caller_profile and caller_profile.get("name"):
        memory_context = f"""
RETURNING CALLER FOUND IN SQLITE DATABASE:
- User ID: {caller_profile['user_id']}
- Name: {caller_profile['name']}
- Language Preference: {caller_profile['language_preference']}
- Caller Facts: {json.dumps(caller_profile['facts'], ensure_ascii=False)}
- Last Interaction: {caller_profile['last_interaction']}

INSTRUCTION: Greet {caller_profile['name']} warmly back by name in Devanagari script and continue from their last interaction/orders!
"""
    elif previous_memory:
        memory_context = f"""
PREVIOUS INTERACTION LOGS:
{previous_memory}
"""
    else:
        memory_context = f"""
NEW CALLER (User ID: {user_id}):
No profile in SQLite yet. Introduce yourself, ask for their name and product preferences, and ask for explicit consent before saving.
"""

    session = AgentSession(
        # Speech to Text with multi-language support (Hindi, English, Hinglish)
        stt=deepgram.STT(
            model="nova-3",
            language="multi"
        ),

        # Ultra-fast Groq LLM (sub-100ms TTFT for instant voice response)
        llm=openai.LLM(
            model="llama-3.1-8b-instant",
            base_url="https://api.groq.com/openai/v1",
            api_key=os.getenv("GROQ_API_KEY"),
            temperature=0.6,
        ),

        # Murf Falcon TTS with hi-IN-karan voice (streams audio on 1st sentence token)
        tts=murf.TTS(
            model="FALCON",
            voice="hi-IN-karan",
            tokenizer=tokenize.basic.SentenceTokenizer(
                min_sentence_len=1
            ),
            text_pacing=True
        ),

        # Voice handling
        turn_detection=None,
        vad=ctx.proc.userdata["vad"],
        preemptive_generation=True,
    )

    await session.start(
        agent=Assistant(memory_context),
        room=ctx.room,
    )

    # Immediately speak initial greeting as soon as room connects
    if caller_profile and caller_profile.get("name"):
        initial_greeting = f"नमस्ते {caller_profile['name']}! व्यापार एआई में वापस स्वागत है। मैं आपकी क्या मदद कर सकता हूँ?"
        await session.say(initial_greeting, add_to_chat_ctx=True)
    else:
        initial_greeting = "नमस्ते! मैं व्यापार एआई हूँ। मैं आपकी क्या मदद कर सकता हूँ?"
        await session.say(initial_greeting, add_to_chat_ctx=True)

    @session.on("user_input_transcribed")
    def on_user_message(event):
        try:
            print(f"[STT User Transcript]: {event.transcript}")
            save_memory(user_id, f"User: {event.transcript}")
        except Exception as e:
            logger.error(f"Memory save error: {e}")
            
    @session.on("agent_speech_committed")
    def on_agent_response(event):
        try:
            print(f"[TTS Agent Response]: {event.content}")
            save_memory(user_id, f"Agent: {event.content}")
        except Exception as e:
            logger.error(f"Memory save error: {e}")


if __name__ == "__main__":
    from livekit.agents import WorkerOptions

    cli.run_app(
        WorkerOptions(
            entrypoint_fnc=my_agent,
            prewarm_fnc=prewarm,
            num_idle_processes=2,
            load_threshold=100.0,
            agent_name="my-agent",
        )
    )