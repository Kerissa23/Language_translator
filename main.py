import gradio as gr
import torch
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
from indic_transliteration import sanscript
from indic_transliteration.sanscript import transliterate
import os
from dotenv import load_dotenv
import google.generativeai as genai

# Load environment variables
load_dotenv(".env")
api_key = os.getenv("VITE_API_KEY")

# --- IMPORTANT CHANGE HERE ---
# Configure the genai library with the API key immediately after loading it
if api_key:
    genai.configure(api_key=api_key)
else:
    print("Warning: VITE_API_KEY not found in .env file. Gemini translations will fail.")

# Detect device
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
print(f"Using device: {DEVICE}")

# Load AI4Bharat IndicTrans2 model
MODEL_NAME = "ai4bharat/indictrans2-en-indic-1B"
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME, trust_remote_code=True)
model = AutoModelForSeq2SeqLM.from_pretrained(MODEL_NAME, trust_remote_code=True).to(DEVICE)

# Language codes for AI4Bharat
LANG_CODE = {
    "English": "eng_Latn",
    "Hindi": "hin_Deva",
    "Gujarati": "guj_Gujr",
    "Marathi": "mar_Deva",
    "Tamil": "tam_Taml",
    "Telugu": "tel_Telu",
    "Kannada": "kan_Knda",
    "Malayalam": "mal_Mlym",
    "Punjabi": "pan_Guru",
    "Bengali": "ben_Beng",
    "Odia": "ori_Orya",
    "Assamese": "asm_Beng",
    "Sanskrit": "san_Deva",
    "Urdu": "urd_Arab",
}

# Transliteration schemes
LANG_TO_SCHEME = {
    "Hindi": sanscript.DEVANAGARI,
    "Gujarati": sanscript.GUJARATI,
    "Marathi": sanscript.DEVANAGARI,
    "Tamil": sanscript.TAMIL,
    "Telugu": sanscript.TELUGU,
    "Kannada": sanscript.KANNADA,
    "Malayalam": sanscript.MALAYALAM,
    "Punjabi": sanscript.GURMUKHI,
    "Bengali": sanscript.BENGALI,
    "Odia": sanscript.ORIYA,
    "Assamese": sanscript.BENGALI,
    "Sanskrit": sanscript.DEVANAGARI,
    "Urdu": None,
    "English": None
}

# Gemini translation function (Python-compatible)
def translate_with_gemini(text, src_lang, tgt_lang):
    if not text.strip():
        return ""

    # No need to pass api_key here if genai.configure() is used globally
    model = genai.GenerativeModel('gemini-2.5-flash') # Using 1.5-flash, ensure it's available and suitable

    prompt = f"""Translate the following text from {src_lang} to {tgt_lang}.
Provide ONLY the raw translated text, without any explanations.

Text to translate:
{text}"""
    try:
        response = model.generate_content(prompt)
        # Check if the response actually contains text to avoid errors on empty/failed responses
        if response and hasattr(response, 'text'):
            return response.text.strip()
        else:
            print("Gemini response did not contain text content.")
            return "Translation failed: No text in Gemini response."
    except Exception as e:
        print("Error translating via Gemini:", e)
        # More specific error handling could go here, e.g., if e is a quota error
        return "Translation failed. Check API key, network, or Gemini usage limits."

# Main translation function
def translate(text, src_lang, tgt_lang):
    if not text.strip():
        return ""

    # English -> Regional: AI4Bharat
    if src_lang == "English":
        try:
            src_code = LANG_CODE[src_lang]
            tgt_code = LANG_CODE[tgt_lang]
            input_text = f"{src_code} {tgt_code} {text}"
            inputs = tokenizer(input_text, return_tensors="pt", padding=True, truncation=True).to(DEVICE)
            generated_ids = model.generate(
                **inputs,
                num_beams=4,
                max_length=256,
                early_stopping=True
            )
            translation = tokenizer.decode(generated_ids[0], skip_special_tokens=True)
        except Exception as e:
            print("Error with AI4Bharat translation:", e)
            return "Translation failed."
    else:
        # Regional -> English or Regional -> Regional: Gemini
        translation = translate_with_gemini(text, src_lang, tgt_lang)

    # Transliterate if target is a regional language
    scheme = LANG_TO_SCHEME.get(tgt_lang)
    if tgt_lang != "English" and scheme:
        # Check if the translation is in Devanagari before transliterating
        # This is a simplification; ideally, you'd verify the script of 'translation'
        # before assuming it's Devanagari for all regional languages.
        # For this setup, assuming Gemini's output for Indian languages might be Devanagari-ish or standard.
        try:
            translation = transliterate(translation, sanscript.DEVANAGARI, scheme)
        except Exception as e:
            print(f"Error during transliteration to {tgt_lang}:", e)
            # You might want to return the untransliterated text or an error
            pass # Continue with the untransliterated text for now

    return translation

# Gradio interface
# Gradio interface
with gr.Blocks(css="""
    body {background-color: #001f4d;}  /* Dark blue background */
    .gr-title {text-align: center; color: white; font-size: 36px; font-weight: bold;}
    .gr-textbox label, .gr-dropdown label, .gr-button {color: white;}  /* Optional: make labels/buttons white */
""") as demo:

    # Centered title
    gr.HTML("<h1 class='gr-title'>Indic Language Translator</h1>")

    with gr.Row():
        src_lang = gr.Dropdown(list(LANG_CODE.keys()), value="English", label="Source Language")
        tgt_lang = gr.Dropdown(list(LANG_CODE.keys()), value="Gujarati", label="Target Language")

    text_input = gr.Textbox(lines=5, placeholder="Enter text here...", label="Input Text")
    output_text = gr.Textbox(lines=5, placeholder="Translation will appear here...", label="Translated Text")

    translate_btn = gr.Button("Translate")
    translate_btn.click(fn=translate, inputs=[text_input, src_lang, tgt_lang], outputs=output_text)

# Launch Gradio app
demo.launch(server_name="127.0.0.1", server_port=7860, inbrowser=True, debug=True)