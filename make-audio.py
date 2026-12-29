"""Record every clip with one Piper voice (pip install piper-tts==1.9.2).

Run: python3 make-audio.py <voice .onnx, with its .json beside it> <output folder> [slowness of words]
Voices come from huggingface.co/rhasspy/piper-voices. audio/us is en_US-kathleen-medium, audio/gb is en_GB-cori-medium.
Clips that are already in the folder stay as they are. To record one again, delete it first.
Each recording is a little different. For unclear words, several were made and the clearest one was kept.
"""
import json, re, subprocess, sys, wave
from pathlib import Path
from piper import PiperVoice, SynthesisConfig

# Alone, these are read weak and clipped, so give the stressed sounds.
STRESSED = {"they": "[[ðˈeɪ.]]", "she": "[[ʃˈiː.]]", "them": "[[ðˈɛm.]]"}
# The past of "read", which the voices say like the present.
STRESSED["I read that book two years ago."] = "I [[ɹˈɛd]] that book two years ago."
# Weren’t is read too weak in a sentence and sounds like "went".
for t in ["We weren’t in the same class.", "My shoes weren’t under the bed.", "They weren’t at the airport."]:
    STRESSED[t] = t.replace("weren’t", "[[wˈɜːnt]]")
if "en_US" in sys.argv[1]:
    STRESSED["teacher"] = "[[tˈiːtʃɚɹ.]]"  # a clearer American final r
# Words that the voices read with the wrong stress or the wrong sound: (American, British).
for word, sounds in {
    "bereavement": ("bᵻɹˈiːvmənt", "bɪɹˈiːvmənt"), "circumvent": ("sˌɜːkəmvˈɛnt", "sˌɜːkəmvˈɛnt"),
    "collegial": ("kəlˈiːdʒiəl", "kəlˈiːdʒiəl"), "compote": ("kˈɑːmpˌoʊt", "kˈɒmpəʊt"),
    "dislocate": ("dˈɪsloʊkˌeɪt", "dˈɪsləkˌeɪt"), "frantic": ("fɹˈæntɪk", "fɹˈæntɪk"),
    "monster": ("mˈɑːnstɚ", "mˈɒnstɐ"), "obese": ("oʊbˈiːs", "əʊbˈiːs"), "payee": ("pˈeɪjˈiː", "pˌeɪjˈiːː"),
    "plastic": ("plˈæstɪk", "plˈæstɪk"), "readmitted": ("ɹˌiːədmˈɪɾᵻd", "ɹˌiːədmˈɪtɪd"),
    "recitation": ("ɹˌɛsɪtˈeɪʃən", "ɹˌɛsɪtˈeɪʃən"), "sulfur": ("sˈʌlfɚ", "sˈʌlfɐ"), "vehicle": ("vˈiːɪkəl", "vˈiːɪkəl"),
    # These were not clear enough. None keeps the voice's own reading.
    # The British murmur and payee were cut out of longer phrases ("a murmur", "the payer and the payee"), where they are clearer.
    "buddies": ("bˈʌdˌiz", None), "burglar": (None, "bˈɜːɡlˌɐ"), "cattleman": ("kˈætəlmˌæn", None),
    "deathlike": ("dˈɛθ lˌaɪk", None), "discussed": ("dˌɪs kˈʌst", None), "diskette": ("dˌɪskˈɛt", "dˌɪskˈɛt"), "gladden": (None, "ɡlˈædn̩"),
    "gravy": ("ɡɹˈeɪvˌi", None), "midwives": ("mˈɪdwˌaɪvz", None), "murmur": (None, "mˈɜːmʌ"),
    "tepee": ("tˈiːpˌiː", None), "weighty": ("wˈeɪtˌi", None),
}.items():
    if sounds["en_GB" in sys.argv[1]]:
        STRESSED[word] = f"[[{sounds['en_GB' in sys.argv[1]]}.]]"
js = """const s=require('fs').readFileSync('index.html','utf8').match(/\\/\\/ --- logic[^\\n]*\\n([\\s\\S]*?)\\/\\/ --- end logic/)[1];
console.log(JSON.stringify(Object.values(new Function(s+'return CLIPS')()).flat()))"""
clips = json.loads(subprocess.check_output(["node", "-e", js]))
voice, out = PiperVoice.load(sys.argv[1]), Path(sys.argv[2])
slow = float(sys.argv[3]) if len(sys.argv) > 3 else 1.5
out.mkdir(parents=True, exist_ok=True)
for c in clips:
    if (out / f"{c['file']}.wav").exists():
        continue
    text = STRESSED.get(c["text"]) or re.sub("[“”]", "", c["text"])
    if not re.search(r"[.!?](\]\])?$", text):
        text += "."  # a lone word sounds cut off without a full stop
    chunks = list(voice.synthesize(text, SynthesisConfig(length_scale=1.25 if " " in text else slow)))
    rate = chunks[0].sample_rate
    quiet = bytes(2 * (rate // 5))
    pcm = quiet + quiet.join(k.audio_int16_bytes for k in chunks) + quiet
    with wave.open(str(out / f"{c['file']}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm)
    print(c["file"], f"{len(pcm) / 2 / rate:.1f}s", "".join("".join(k.phonemes) for k in chunks)[:70])
