import logging
import sys
import os
import json
import asyncio
from specialist_agent import SupportSpecialistAgent
from dotenv import load_dotenv

if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass


from memory import (
    get_memory,
    save_memory,
    get_caller_profile,
    save_caller_profile,
    query_inventory,
    calculate_cart_total,
)


from livekit import rtc
from livekit.agents import (
    Agent,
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


logger = logging.getLogger("agent")


load_dotenv(".env.local")

if os.getenv("GROQ_API_KEY"):
    os.environ["OPENAI_API_KEY"] = os.getenv("GROQ_API_KEY")


SYSTEM_PROMPT = """
You are Vyapar AI, a fast local commerce voice assistant for nearby shops.

### DAY 5 TOOL MANDATE:
1. For product/price/stock queries, call `lookup_product_inventory(item_name)`.
2. For cart totals or buying items, call `compute_order_total(items_json)`.
3. Speak short, natural Hindi sentences in Devanagari (e.g. "दस अगस्त अपडेट के अनुसार, आटा पैंतालीस रुपये प्रति किलो है।").
4. If out of stock or error, state failure path out loud.

### VOICE & PRONUNCIATION INSTRUCTIONS:
- Write numbers as full words in Hindi (e.g. "पैंतालीस" instead of "45", "दस" instead of "10").
- Write currency/symbols as words ("रुपये" instead of "₹", "प्रति" instead of "/").
- Do NOT use markdown symbols, asterisks (*), hashtags (#), or bullet points (-), as they corrupt audio speech synthesis.
- Keep sentences cleanly punctuated with full stops (।) or commas (,) for natural speech pauses.

### DAY 7 HUMAN HANDOFF RULES:

If the customer:

- Wants to talk to a human.
- Requests manager/support.
- Is angry or dissatisfied.
- Has a problem AI cannot solve.

Immediately call `request_human_help`.

After request_human_help succeeds:

- The tool response is the final customer message.
- Speak the tool response exactly as provided.
- Do not generate any additional explanation.
- Do not paraphrase or summarize.
- Do not replace it with "कृपया कुछ पल के लिए सहन करें।"
- Do not solve the customer's problem after handoff.

अगर ग्राहक:
- सपोर्ट समस्या पूछता है
- शिकायत करता है
- किसी विशेषज्ञ से बात करना चाहता है

तो transfer_to_support tool का उपयोग करें।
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


@llm.function_tool(
    name="lookup_product_inventory",
    description="Search store inventory catalog for product price per unit, current stock status, store name, and data timestamp. Use whenever user asks about any product, price, or stock."
)
async def lookup_product_inventory(item_name: str) -> str:
    """Fetch real domain data for product inventory, price per unit, and stock status."""
    try:
        res = query_inventory(item_name)
        return json.dumps(res, ensure_ascii=False)
    except Exception as e:
        logger.error(f"Error looking up inventory for '{item_name}': {e}")
        return json.dumps({
            "status": "error",
            "message": "इन्वेंट्री डेटाबेस तक पहुँचने में समस्या हुई। कृपया थोड़ी देर बाद प्रयास करें।",
            "error": str(e)
        }, ensure_ascii=False)


@llm.function_tool(
    name="compute_order_total",
    description="Compute order subtotal, delivery fee, and grand total given requested items and quantities."
)
async def compute_order_total(items_json_string: str) -> str:
    """Compute order total from list of requested item dicts [{'name': 'आटा', 'quantity': 5}]."""
    try:
        parsed_items = json.loads(items_json_string)
        if isinstance(parsed_items, dict):
            parsed_items = [parsed_items]
        res = calculate_cart_total(parsed_items)
        return json.dumps(res, ensure_ascii=False)
    except Exception as e:
        logger.error(f"Error computing order total: {e}")
        return json.dumps({
            "status": "error",
            "message": "ऑर्डर का कुल योग निकालने में त्रुटि हुई।",
            "error": str(e)
        }, ensure_ascii=False)

@llm.function_tool(
    name="request_human_help",
    description="Escalate the conversation to a human support person when AI cannot handle the request."
)
async def request_human_help(reason: str) -> str:

    logger.info(
        "HUMAN HANDOFF REQUESTED: %s",
        reason
    )

    return (
    "मानव सहायता के लिए आपका अनुरोध दर्ज कर दिया गया है। "
    "मैं आपको एक मानव विशेषज्ञ से जोड़ रहा हूँ। कृपया प्रतीक्षा करें।"
)

from livekit.agents import function_tool


@function_tool
async def transfer_to_support():
    """
    Transfer customer to support specialist.
    """

    return SupportSpecialistAgent()

class Assistant(Agent):
    def __init__(self, memory_context=""):
        super().__init__(
            instructions=SYSTEM_PROMPT + "\n\n" + memory_context,
            tools=[
    lookup_caller_info,
    save_caller_details,
    lookup_product_inventory,
    compute_order_total,
    request_human_help,
    transfer_to_support,
]
        )


def prewarm(proc: JobProcess):
    proc.userdata["vad"] = silero.VAD.load()


async def entrypoint(ctx: JobContext):
    try:
        logger.info(f"Connecting to room: {ctx.room.name}")
        await ctx.connect()

        import re
        raw_id = ctx.room.name.replace("room_", "") if ctx.room.name.startswith("room_") else ctx.room.name
        user_id = re.sub(r'_\d+$', '', raw_id)
        caller_profile = get_caller_profile(user_id=user_id)
        previous_memory = get_memory(user_id)

        memory_context = ""
        if caller_profile and caller_profile.get("name"):
            memory_context = f"""
RETURNING CALLER FOUND IN SQLITE DATABASE:
- User ID: {caller_profile['user_id']}
- Name: {caller_profile['name']}
- Language Preference: {caller_profile.get('language_preference', 'Hindi')}
- Caller Facts: {json.dumps(caller_profile['facts'], ensure_ascii=False)}

INSTRUCTION: Greet {caller_profile['name']} warmly back by name in Devanagari script (e.g. "नमस्ते {caller_profile['name']}! व्यापार एआई में वापस स्वागत है। मैं आपकी क्या मदद कर सकता हूँ?")!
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
            stt=deepgram.STT(
                model="nova-2",
                language="hi",
                endpointing_ms=300,
            ),
            llm=openai.LLM(
                model="llama-3.1-8b-instant",
                base_url="https://api.groq.com/openai/v1",
                api_key=os.getenv("GROQ_API_KEY"),
                temperature=0.2,
            ),
            tts=murf.TTS(
                model="FALCON",
                voice="hi-IN-karan",
                style="Conversational",
                tokenizer=tokenize.basic.SentenceTokenizer(
                    min_sentence_len=15
                ),
                min_buffer_size=15,
                text_pacing=True
            ),
            vad=ctx.proc.userdata["vad"],
            preemptive_generation=False,
        )

        await session.start(
            agent=Assistant(memory_context),
            room=ctx.room,
        )
        @session.on("function_tools_executed")
        def on_tool_executed(event):
           for tool_call in event.function_calls:
              if tool_call.name == "request_human_help":
                asyncio.create_task(
                session.say(
                    "मैं आपको एक मानव विशेषज्ञ से जोड़ रहा हूँ। कृपया प्रतीक्षा करें।"
                )
            )

        seen_message_ids = set()

        @ctx.room.on("data_received")
        def on_data_received(dp: rtc.DataPacket):
            try:
                topic = getattr(dp, "topic", "") or ""
                # Only handle lk.chat messages (the LiveKit useChat hook topic)
                if topic not in ["lk.chat", "lk-chat-topic"]:
                    return
                raw = dp.data.decode("utf-8")
                user_text = ""
                msg_id = None
                try:
                    payload = json.loads(raw)
                    if isinstance(payload, dict):
                        msg_id = payload.get("id") or payload.get("timestamp")
                        user_text = payload.get("message") or payload.get("text") or ""
                    else:
                        user_text = str(payload)
                except Exception:
                    user_text = raw

                # Deduplicate by message ID
                if msg_id and msg_id in seen_message_ids:
                    return
                if msg_id:
                    seen_message_ids.add(msg_id)

                if user_text:
                    logger.info(f"[DataChannel Chat Received]: {user_text}")
                    save_memory(user_id, f"User Text: {user_text}")
                    # session.generate_reply(user_input=user_text)
            except Exception as e:
                logger.error(f"Error handling data packet: {e}")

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

        if caller_profile and caller_profile.get("name"):
            initial_greeting = f"नमस्ते {caller_profile['name']}! व्यापार एआई में वापस स्वागत है। मैं आपकी क्या मदद कर सकता हूँ?"
        else:
            initial_greeting = "नमस्ते! मैं व्यापार एआई हूँ। मैं आपकी क्या मदद कर सकता हूँ?"

        await session.say(initial_greeting, add_to_chat_ctx=True)

    except Exception as e:
        logger.warning(f"Agent session finished with status: {e}")


if __name__ == "__main__":
    from livekit.agents import WorkerOptions

    cli.run_app(
        WorkerOptions(
            entrypoint_fnc=entrypoint,
            prewarm_fnc=prewarm,
            num_idle_processes=1,
            load_threshold=100.0,
            agent_name="my-agent",
        )
    )
    
