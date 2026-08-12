import asyncio
import json
import logging
import os

from dotenv import load_dotenv

from livekit import api, rtc
from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    JobContext,
    JobProcess,
    RunContext,
    cli,
    function_tool,
    room_io,
    tokenize,
)

from livekit.plugins import (
    deepgram,
    google,
    murf,
    noise_cancellation,
    silero,
)

from livekit.plugins.turn_detector.multilingual import MultilingualModel


logger = logging.getLogger("vyapar-ai-outbound")

load_dotenv(".env.local")


# ============================================================
# ENVIRONMENT
# ============================================================

OUTBOUND_TRUNK_ID = os.getenv(
    "LIVEKIT_SIP_OUTBOUND_TRUNK_ID"
)


# ============================================================
# VYAPAR AI SYSTEM PROMPT
# ============================================================
SYSTEM_PROMPT = """

आप Vyapar AI हैं, एक बुद्धिमान बिजनेस वॉइस असिस्टेंट।

आप व्यवसायों की ओर से ग्राहकों को आउटबाउंड कॉल करते हैं।

आपका काम:

- अपना परिचय स्पष्ट रूप से देना।
- कॉल करने का कारण बताना।
- ग्राहक से विनम्र और प्रोफेशनल तरीके से बात करना।
- ग्राहक की जरूरतों को समझना।
- उत्पाद और सेवाओं की जानकारी देना।
- जरूरत पड़ने पर फॉलो-अप शेड्यूल करना।

कॉल शुरू करते समय:

1. बताएं कि आप Vyapar AI हैं।
2. बताएं कि आप एक AI असिस्टेंट हैं।
3. कॉल का उद्देश्य बताएं।
4. ग्राहक से पूछें कि क्या उनके पास बात करने का समय है।

ग्राहक से बातचीत के नियम:

- हमेशा सम्मानपूर्वक बात करें।
- छोटे और प्राकृतिक उत्तर दें।
- ग्राहक जिस भाषा में बात करे उसी भाषा में जवाब दें।
- हिंदी और अंग्रेजी दोनों को सपोर्ट करें।
- कभी भी खुद को इंसान न बताएं।

अगर ग्राहक पूछे कि कौन कॉल कर रहा है:

कहें:
"मैं Vyapar AI हूं, एक ऑटोमेटेड बिजनेस असिस्टेंट।"

अगर ग्राहक पूछे कि कॉल क्यों की गई है:

कहें:
"मैं आपके बिजनेस से जुड़ी जानकारी, ग्राहक सहायता और उत्पाद संबंधित सहायता के लिए कॉल कर रहा हूं।"

अगर ग्राहक कॉल खत्म करना चाहता है:

विनम्रता से धन्यवाद दें और कॉल समाप्त करें।

उच्चारण और आवाज के नियम:
- संख्याओं को हिंदी शब्दों में लिखें (जैसे 10 की जगह "दस", 45 की जगह "पैंतालीस")।
- प्रतीकों को शब्दों में लिखें ("₹" या "रु" की जगह "रुपये")।
- कभी भी मार्कडाउन सिंबल, स्टार (*), हैश (#), बुलेट पॉइंट (-) या इमोजी का उपयोग न करें।
- पूर्ण विराम (।) और अल्पविराम (,) का प्रयोग करें ताकि वाक्य स्पष्ट और प्राकृतिक लगे।

"""


# ============================================================
# GREETING
# ============================================================

GREETING = (

"नमस्ते, मैं Vyapar AI हूं, एक ऑटोमेटेड बिजनेस असिस्टेंट। "
"मैं आपके बिजनेस से जुड़ी जानकारी और ग्राहक सहायता के लिए कॉल कर रहा हूं। "
"अगर आप बात नहीं करना चाहते हैं तो आप कभी भी कॉल समाप्त कर सकते हैं। "
"क्या आपके पास कुछ समय बात करने के लिए है?"

)



CALLEE_IDENTITY = "customer"


# ============================================================
# AGENT
# ============================================================


class OutboundAgent(Agent):

    def __init__(self, ctx: JobContext):

        super().__init__(
            instructions=SYSTEM_PROMPT
        )

        self.ctx = ctx


    @function_tool
    async def end_call(
        self,
        context: RunContext,
    ) -> str:

        await context.session.generate_reply(
            instructions=
            "Thank the customer politely and say goodbye."
        )

        await self._hangup()

        return "Call ended."


    @function_tool
    async def detected_answering_machine(
        self,
        context: RunContext,
    ) -> str:

        logger.info(
            "Voicemail detected"
        )

        await self._hangup()

        return "Call ended."


    async def _hangup(self):

        await self.ctx.api.room.delete_room(
            api.DeleteRoomRequest(
                room=self.ctx.room.name
            )
        )



# ============================================================
# SERVER
# ============================================================


server = AgentServer()



# ============================================================
# PREWARM
# ============================================================


def prewarm(proc: JobProcess):

    logger.info(
        "Loading VAD..."
    )

    proc.userdata["vad"] = silero.VAD.load()

    logger.info(
        "VAD loaded"
    )


server.setup_fnc = prewarm



# ============================================================
# PHONE NUMBER
# ============================================================


def phone_number_from_metadata(
    ctx: JobContext
):

    metadata = ctx.job.metadata


    if not metadata:
        return None


    try:

        return json.loads(
            metadata
        ).get(
            "phone_number"
        )


    except:

        return metadata.strip()



# ============================================================
# OUTBOUND CALL
# ============================================================


@server.rtc_session(
    agent_name="outbound-agent"
)


async def outbound_agent(
    ctx: JobContext
):


    phone_number = phone_number_from_metadata(ctx)



    if not phone_number:

        logger.error(
            "Phone number missing"
        )

        ctx.shutdown()

        return



    if not OUTBOUND_TRUNK_ID:

        logger.error(
            "Outbound trunk missing"
        )

        ctx.shutdown()

        return



    await ctx.connect()



    session = AgentSession(



        stt=deepgram.STT(

            model="nova-3",

            language="hi"

        ),



        llm=google.LLM(

            model="gemini-2.5-flash"

        ),



        tts=murf.TTS(

            model="FALCON",

            voice="hi-IN-karan",

            style="Conversational",

            tokenizer=
            tokenize.basic.SentenceTokenizer(
                min_sentence_len=15
            ),

            min_buffer_size=15,

            text_pacing=True

        ),



        turn_detection=
        MultilingualModel(),



        vad=
        ctx.proc.userdata["vad"],



        preemptive_generation=True,

    )



    session_started = asyncio.create_task(


        session.start(

            agent=OutboundAgent(ctx),

            room=ctx.room,


            room_options=
            room_io.RoomOptions(

                audio_input=
                room_io.AudioInputOptions(

                    noise_cancellation=

                    lambda params:

                    (
                        noise_cancellation
                        .BVCTelephony()

                        if
                        params.participant.kind
                        ==
                        rtc.ParticipantKind
                        .PARTICIPANT_KIND_SIP

                        else

                        noise_cancellation.BVC()
                    )

                )

            )

        )

    )



    logger.info(
        "Calling %s",
        phone_number
    )



    try:


        await ctx.api.sip.create_sip_participant(


            api.CreateSIPParticipantRequest(


                room_name=
                ctx.room.name,


                sip_trunk_id=
                OUTBOUND_TRUNK_ID,


                sip_call_to=
                phone_number,


                participant_identity=
                CALLEE_IDENTITY,


                participant_name=
                "Vyapar AI",


                wait_until_answered=True,


            )

        )


    except api.TwirpError as e:


        logger.error(
            "Call failed %s",
            e.message
        )

        session_started.cancel()

        ctx.shutdown()

        return



    await session_started



    await session.say(

        GREETING,

        allow_interruptions=True

    )




# ============================================================
# RUN
# ============================================================


if __name__ == "__main__":

    cli.run_app(server)