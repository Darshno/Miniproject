import { useMemo, useState, type ButtonHTMLAttributes } from "react";
import {
  ArrowDownUp,
  BookOpen,
  Check,
  ChevronDown,
  Clipboard,
  Info,
  Leaf,
  Lightbulb,
  Languages,
  RotateCcw,
  Send,
  Volume2,
} from "lucide-react";
import {
  containsKannadaUnicode,
  convertKannadaToPingara,
} from "../lib/tuluConverter";

type Language = "English" | "Kannada" | "Tulu" | "Kodava";
type CopyKind = "unicode" | "pingara" | null;
type ActionButtonVariant = "primary" | "icon" | "copy" | "quiet";

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ActionButtonVariant;
};

function ActionButton({
  variant = "quiet",
  className,
  ...props
}: ActionButtonProps) {
  return (
    <button
      {...props}
      className={`action-button action-button--${variant}${className ? ` ${className}` : ""}`}
    />
  );
}

type Phrase = {
  english: string;
  kannada: string;
  tulu: string;
  note: string;
};

const LANGUAGES: Language[] = ["English", "Kannada", "Tulu", "Kodava"];

const LANGUAGE_CODES: Record<Exclude<Language, "Kodava">, string> = {
  English: "en",
  Kannada: "kn",
  Tulu: "tcy",
};

const PHRASES: Phrase[] = [
  {
    english: "Hello, how are you?",
    kannada: "ನಮಸ್ಕಾರ, ನೀವು ಹೇಗಿದ್ದೀರಿ?",
    tulu: "ನಮಸ್ಕಾರ, ಎಂಚ ಉಲ್ಲರ್?",
    note: "A warm everyday greeting",
  },
  {
    english: "Good morning",
    kannada: "ಶುಭೋದಯ",
    tulu: "ಬೊಕ್ಕ ಬಯಲಾದ್",
    note: "A bright start to the day",
  },
  {
    english: "Thank you very much",
    kannada: "ತುಂಬಾ ಧನ್ಯವಾದಗಳು",
    tulu: "ತುಂಬ ಧನ್ಯವಾದ",
    note: "A little extra gratitude",
  },
  {
    english: "Where is the market?",
    kannada: "ಮಾರುಕಟ್ಟೆ ಎಲ್ಲಿದೆ?",
    tulu: "ಅಂಗಡಿ ಎಲ್ಲಿ ಉಂಡು?",
    note: "Useful when exploring town",
  },
  {
    english: "I am learning Tulu",
    kannada: "ನಾನು ತುಳು ಕಲಿಯುತ್ತಿದ್ದೇನೆ",
    tulu: "ಯಾನ್ ತುಳು ಕಲ್ಪುನಿ",
    note: "A proud learner's phrase",
  },
  {
    english: "See you tomorrow",
    kannada: "ನಾಳೆ ಭೇಟಿಯಾಗೋಣ",
    tulu: "ನಾಳೆ ಸಿಕ್ಕೊಡು",
    note: "A friendly sign-off",
  },
];

const getPhraseValue = (phrase: Phrase, language: Language) => {
  if (language === "Kannada") return phrase.kannada;
  if (language === "Tulu") return phrase.tulu;
  if (language === "Kodava") return "";
  return phrase.english;
};

const normalize = (value: string) =>
  value.trim().replace(/\s+/g, " ").toLocaleLowerCase();

function findPhrase(value: string, source: Language) {
  const normalized = normalize(value);
  return PHRASES.find(
    phrase => normalize(getPhraseValue(phrase, source)) === normalized
  );
}

function selectLabel(language: Language) {
  if (language === "Kannada") return "ಕನ್ನಡ";
  if (language === "Tulu") return "ತುಳು";
  if (language === "Kodava") return "Kodava";
  return "English";
}

function displayText(text: string, language: Language) {
  return language === "Tulu" && containsKannadaUnicode(text)
    ? convertKannadaToPingara(text)
    : text;
}

type AlphabetLetter = { glyph: string; roman: string; sound?: string };

const TULU_VOWELS: AlphabetLetter[] = [
  { glyph: "ಅ", roman: "a", sound: "as in about" },
  { glyph: "ಆ", roman: "ā", sound: "long a" },
  { glyph: "ಇ", roman: "i", sound: "as in sit" },
  { glyph: "ಈ", roman: "ī", sound: "long i" },
  { glyph: "ಉ", roman: "u", sound: "as in put" },
  { glyph: "ಊ", roman: "ū", sound: "long u" },
  { glyph: "ಋ", roman: "ṛ", sound: "vocalic r" },
  { glyph: "ೠ", roman: "ṝ", sound: "long vocalic r" },
  { glyph: "ಎ", roman: "e", sound: "short e" },
  { glyph: "ಏ", roman: "ē", sound: "long e" },
  { glyph: "ಐ", roman: "ai", sound: "as in aisle" },
  { glyph: "ಒ", roman: "o", sound: "short o" },
  { glyph: "ಓ", roman: "ō", sound: "long o" },
  { glyph: "ಔ", roman: "au", sound: "as in out" },
];

const TULU_CONSONANTS: AlphabetLetter[] = [
  { glyph: "ಕ", roman: "ka" },
  { glyph: "ಖ", roman: "kha" },
  { glyph: "ಗ", roman: "ga" },
  { glyph: "ಘ", roman: "gha" },
  { glyph: "ಙ", roman: "ṅa" },
  { glyph: "ಚ", roman: "ca" },
  { glyph: "ಛ", roman: "cha" },
  { glyph: "ಜ", roman: "ja" },
  { glyph: "ಝ", roman: "jha" },
  { glyph: "ಞ", roman: "ña" },
  { glyph: "ಟ", roman: "ṭa" },
  { glyph: "ಠ", roman: "ṭha" },
  { glyph: "ಡ", roman: "ḍa" },
  { glyph: "ಢ", roman: "ḍha" },
  { glyph: "ಣ", roman: "ṇa" },
  { glyph: "ತ", roman: "ta" },
  { glyph: "ಥ", roman: "tha" },
  { glyph: "ದ", roman: "da" },
  { glyph: "ಧ", roman: "dha" },
  { glyph: "ನ", roman: "na" },
  { glyph: "ಪ", roman: "pa" },
  { glyph: "ಫ", roman: "pha" },
  { glyph: "ಬ", roman: "ba" },
  { glyph: "ಭ", roman: "bha" },
  { glyph: "ಮ", roman: "ma" },
  { glyph: "ಯ", roman: "ya" },
  { glyph: "ರ", roman: "ra" },
  { glyph: "ಲ", roman: "la" },
  { glyph: "ವ", roman: "va" },
  { glyph: "ಶ", roman: "śa" },
  { glyph: "ಷ", roman: "ṣa" },
  { glyph: "ಸ", roman: "sa" },
  { glyph: "ಹ", roman: "ha" },
  { glyph: "ಳ", roman: "ḷa" },
];

const KODAVA_VOWELS: AlphabetLetter[] = [
  { glyph: "ಅ", roman: "a", sound: "short open vowel" },
  { glyph: "ಆ", roman: "ā", sound: "long a" },
  { glyph: "ಇ", roman: "i", sound: "short i" },
  { glyph: "ಈ", roman: "ī", sound: "long i" },
  { glyph: "ಉ", roman: "u", sound: "short u" },
  { glyph: "ಊ", roman: "ū", sound: "long u" },
  { glyph: "ಎ", roman: "e", sound: "short e" },
  { glyph: "ಏ", roman: "ē", sound: "long e" },
  { glyph: "ಐ", roman: "ai", sound: "diphthong" },
  { glyph: "ಒ", roman: "o", sound: "short o" },
  { glyph: "ಓ", roman: "ō", sound: "long o" },
  { glyph: "ಔ", roman: "au", sound: "diphthong" },
  { glyph: "ಋ", roman: "ṛ", sound: "loanword form" },
  { glyph: "ೠ", roman: "ṝ", sound: "long loanword form" },
  { glyph: "ಌ", roman: "ḷ", sound: "vocalic l" },
  { glyph: "ೡ", roman: "ḹ", sound: "long vocalic l" },
];

const KODAVA_CONSONANTS: AlphabetLetter[] = [
  { glyph: "ಕ", roman: "ka" },
  { glyph: "ಗ", roman: "ga" },
  { glyph: "ಙ", roman: "ṅa" },
  { glyph: "ಚ", roman: "ca" },
  { glyph: "ಜ", roman: "ja" },
  { glyph: "ಞ", roman: "ña" },
  { glyph: "ಟ", roman: "ṭa" },
  { glyph: "ಡ", roman: "ḍa" },
  { glyph: "ಣ", roman: "ṇa" },
  { glyph: "ತ", roman: "ta" },
  { glyph: "ದ", roman: "da" },
  { glyph: "ನ", roman: "na" },
  { glyph: "ಪ", roman: "pa" },
  { glyph: "ಬ", roman: "ba" },
  { glyph: "ಮ", roman: "ma" },
  { glyph: "ಯ", roman: "ya" },
  { glyph: "ರ", roman: "ra" },
  { glyph: "ಲ", roman: "la" },
  { glyph: "ವ", roman: "va" },
  { glyph: "ಶ", roman: "śa" },
  { glyph: "ಸ", roman: "sa" },
  { glyph: "ಹ", roman: "ha" },
  { glyph: "ಳ", roman: "ḷa" },
  { glyph: "ಱ", roman: "ṟa" },
];

function AlphabetGrid({
  letters,
  tulu,
}: {
  letters: AlphabetLetter[];
  tulu?: boolean;
}) {
  return (
    <div className="alphabet-grid">
      {letters.map(letter => (
        <div className="alphabet-cell" key={`${letter.glyph}-${letter.roman}`}>
          <span className={`alphabet-glyph ${tulu ? "tulu-script" : ""}`}>
            {tulu ? convertKannadaToPingara(letter.glyph) : letter.glyph}
          </span>
          <span className="alphabet-roman">{letter.roman}</span>
          {letter.sound && (
            <span className="alphabet-sound">{letter.sound}</span>
          )}
        </div>
      ))}
    </div>
  );
}

function AlphabetCharts() {
  const [chart, setChart] = useState<"tulu" | "kodava">("tulu");
  const isTulu = chart === "tulu";

  return (
    <section className="alphabet-page" aria-labelledby="alphabet-title">
      <div className="alphabet-hero">
        <div className="eyebrow">
          <span className="eyebrow-dot" /> Learn the shapes behind the words
        </div>
        <h1 id="alphabet-title">
          Learn the <span>letters</span>.
        </h1>
        <p>
          Explore a quick visual reference for Tulu and Kodava Takk. Tulu uses
          the supplied Pingara script font here; Kodava is shown in its commonly
          used Kannada-script form.
        </p>
      </div>
      <div className="chart-tabs" aria-label="Alphabet chart language">
        <button
          type="button"
          aria-pressed={isTulu}
          className={isTulu ? "active" : ""}
          onClick={() => setChart("tulu")}
        >
          <span className="chart-tab-mark">
            <Leaf size={17} />
          </span>
          <span>
            <strong>Tulu</strong>
            <small>Tulu Lipi · Pingara</small>
          </span>
        </button>
        <button
          type="button"
          aria-pressed={!isTulu}
          className={!isTulu ? "active" : ""}
          onClick={() => setChart("kodava")}
        >
          <span className="chart-tab-mark kodava-mark">
            <Languages size={17} />
          </span>
          <span>
            <strong>Kodava Takk</strong>
            <small>ಕನ್ನಡ script reference</small>
          </span>
        </button>
      </div>
      <section
        className="alphabet-card"
        aria-label={isTulu ? "Tulu alphabet chart" : "Kodava alphabet chart"}
      >
        <div className="alphabet-card-heading">
          <div>
            <p className="section-kicker">
              {isTulu ? "TULU LIPI" : "KODAVA TAKK"}
            </p>
            <h2>{isTulu ? "Tulu alphabet" : "Kodava alphabet reference"}</h2>
          </div>
          <span className="alphabet-count">
            {isTulu
              ? "14 vowels · 34 consonants"
              : "16 vowels · 24 core consonants"}
          </span>
        </div>
        <div className="alphabet-section">
          <div className="alphabet-section-title">
            <h3>Vowels</h3>
            <span>{isTulu ? "Svara" : "Svara · vowel forms"}</span>
          </div>
          <AlphabetGrid
            letters={isTulu ? TULU_VOWELS : KODAVA_VOWELS}
            tulu={isTulu}
          />
        </div>
        <div className="alphabet-section">
          <div className="alphabet-section-title">
            <h3>Consonants</h3>
            <span>{isTulu ? "Vyañjana" : "Vyañjana · core set"}</span>
          </div>
          <AlphabetGrid
            letters={isTulu ? TULU_CONSONANTS : KODAVA_CONSONANTS}
            tulu={isTulu}
          />
        </div>
        <div className="chart-note">
          <Info size={17} />
          <p>
            {isTulu
              ? "Tulu is commonly written in Kannada today, while the traditional Tulu-Tigalari script is also available in Unicode. This view uses your Pingara font for the Tulu glyphs."
              : "Kodava Takk is mostly written in Kannada script. Dedicated Kodava scripts exist, but they are not yet a settled Unicode writing system, so this chart is a practical Kannada-script reference."}
          </p>
        </div>
      </section>
    </section>
  );
}

async function translateOnline(
  text: string,
  source: Language,
  target: Language
): Promise<{ text: string; note?: string }> {
  if (source === target) return { text };

  if (target === "Kodava") {
    if (source !== "English") {
      throw new Error(
        "The Kodava model currently supports English to Kodava translation only."
      );
    }

    const response = await fetch("/api/kodava/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!response.ok) {
      const payload = (await response.json()) as { error?: unknown };
      throw new Error(
        typeof payload.error === "string"
          ? payload.error
          : `Kodava translation failed with ${response.status}`
      );
    }

    const payload = (await response.json()) as Record<string, unknown>;
    const translation = [
      payload.translation,
      payload.translated_text,
      payload.output,
      payload.result,
      payload.kodava,
    ].find(
      (value): value is string =>
        typeof value === "string" && value.trim().length > 0
    );

    if (!translation) throw new Error("Kodava API returned no translation.");
    return {
      text: translation.trim(),
      ...(typeof payload.refinementWarning === "string"
        ? { note: payload.refinementWarning }
        : {}),
    };
  }

  if (source === "Kodava") {
    throw new Error(
      "Kodava to English translation is not supported by this model yet."
    );
  }

  const params = new URLSearchParams({
    client: "gtx",
    sl: LANGUAGE_CODES[source],
    tl: LANGUAGE_CODES[target],
    dt: "t",
    q: text,
  });
  const response = await fetch(
    `https://translate.googleapis.com/translate_a/single?${params.toString()}`
  );
  if (!response.ok)
    throw new Error(`Online translation failed with ${response.status}`);

  const payload = (await response.json()) as unknown;
  const segments =
    Array.isArray(payload) && Array.isArray(payload[0]) ? payload[0] : [];
  const translation = segments
    .filter(
      (segment): segment is unknown[] =>
        Array.isArray(segment) && typeof segment[0] === "string"
    )
    .map(segment => segment[0] as string)
    .join("")
    .trim();

  if (!translation) throw new Error("Online translation returned no text");
  return { text: translation };
}

export default function Home() {
  const [sourceLanguage, setSourceLanguage] = useState<Language>("English");
  const [targetLanguage, setTargetLanguage] = useState<Language>("Tulu");
  const [sourceText, setSourceText] = useState("Hello, how are you?");
  const [result, setResult] = useState("ನಮಸ್ಕಾರ, ಎಂಚ ಉಲ್ಲರ್?");
  const [translationNote, setTranslationNote] = useState("");
  const [status, setStatus] = useState<
    "idle" | "translating" | "translated" | "fallback"
  >("translated");
  const [copiedKind, setCopiedKind] = useState<CopyKind>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("");
  const [showAllExamples, setShowAllExamples] = useState(false);
  const [activeTab, setActiveTab] = useState<"translate" | "alphabets">(
    "translate"
  );

  const activePhrase = useMemo(
    () => findPhrase(sourceText, sourceLanguage),
    [sourceText, sourceLanguage]
  );
  const visibleExamples = showAllExamples ? PHRASES : PHRASES.slice(0, 3);

  const translate = async () => {
    if (!sourceText.trim()) {
      setResult(
        "Type a phrase above and NLLB Based Translator will find the closest match."
      );
      setStatus("fallback");
      return;
    }

    setStatus("translating");
    setTranslationNote("");
    setCopiedKind(null);
    try {
      const onlineTranslation = await translateOnline(
        sourceText.trim(),
        sourceLanguage,
        targetLanguage
      );
      setResult(onlineTranslation.text);
      setTranslationNote(onlineTranslation.note ?? "");
      setStatus("translated");
    } catch (error) {
      const phrase =
        sourceLanguage === "Kodava" || targetLanguage === "Kodava"
          ? undefined
          : findPhrase(sourceText, sourceLanguage);
      if (phrase) {
        setResult(getPhraseValue(phrase, targetLanguage));
        setStatus("translated");
      } else {
        const message =
          error instanceof Error
            ? error.message
            : "The translation service is unavailable.";
        setResult(
          targetLanguage === "Kodava" || sourceLanguage === "Kodava"
            ? message
            : "The online translator is unavailable right now. Try again in a moment, or choose one of the example phrases below."
        );
        setStatus("fallback");
      }
    }
  };

  const swapLanguages = () => {
    const nextSource = targetLanguage;
    const nextTarget = sourceLanguage;
    setSourceLanguage(nextSource);
    setTargetLanguage(nextTarget);
    setSourceText(result);
    setResult(sourceText);
    setStatus("translated");
    setCopiedKind(null);
  };

  const copyResult = async (kind: Exclude<CopyKind, null>) => {
    if (!result || status === "fallback") return;
    if (kind === "pingara" && targetLanguage !== "Tulu") return;
    const value =
      kind === "unicode" ? result : displayText(result, targetLanguage);
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKind(kind);
      window.setTimeout(() => setCopiedKind(null), 1800);
    } catch {
      setCopiedKind(null);
    }
  };

  const listen = () => {
    if (!("speechSynthesis" in window) || !result || status === "fallback") {
      setVoiceMessage("Speech playback is not available in this browser.");
      return;
    }

    setVoiceMessage("");
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(result);
    utterance.lang =
      targetLanguage === "Kannada"
        ? "kn-IN"
        : targetLanguage === "Tulu"
          ? "tcy-IN"
          : "en-IN";
    utterance.rate = 0.85;
    utterance.onstart = () => setIsListening(true);
    utterance.onend = () => setIsListening(false);
    utterance.onerror = () => {
      setIsListening(false);
      setVoiceMessage("Speech playback could not start.");
    };
    window.speechSynthesis.speak(utterance);
  };

  const useExample = (phrase: Phrase) => {
    if (sourceLanguage === "Kodava" || targetLanguage === "Kodava") return;
    setSourceText(getPhraseValue(phrase, sourceLanguage));
    setResult(getPhraseValue(phrase, targetLanguage));
    setStatus("translated");
    setCopiedKind(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app-shell">
      <header className="site-header page-width">
        <a
          href="#top"
          className="brand"
          aria-label="NLLB Based Translator home"
        >
          <span className="brand-mark">
            <Leaf size={19} strokeWidth={2.7} />
          </span>
          <span className="brand-name">NLLB Based Translator</span>
        </a>
      </header>

      <main id="top" className="page-width">
        <nav className="app-tabs" aria-label="NLLB Based Translator sections">
          <button
            type="button"
            aria-current={activeTab === "translate" ? "page" : undefined}
            className={activeTab === "translate" ? "active" : ""}
            onClick={() => setActiveTab("translate")}
          >
            <Send size={15} /> Translator
          </button>
          <button
            type="button"
            aria-current={activeTab === "alphabets" ? "page" : undefined}
            className={activeTab === "alphabets" ? "active" : ""}
            onClick={() => setActiveTab("alphabets")}
          >
            <BookOpen size={15} /> Alphabet charts
          </button>
        </nav>
        {activeTab === "translate" ? (
          <>
            <section className="hero-copy" aria-labelledby="page-title">
              <h1 id="page-title">
                Language tools,
                <br />
                <span>rooted here.</span>
              </h1>
              <p className="hero-subtitle">
                Translate English, Kannada, and Tulu online, or translate
                English to Kodava using your model and dictionary backup.
                Explore the alphabet charts and copy Tulu in Unicode or Pingara.
              </p>
            </section>

            <section
              id="translator"
              className="translator-card"
              aria-label="Translator"
            >
              <div className="card-topline">
                <div>
                  <h2 className="translator-title">Translate a phrase</h2>
                  <p className="section-description">
                    Choose languages, enter text, and translate. Kodava uses the
                    model when available and falls back to the dictionary.
                  </p>
                </div>
                <ActionButton
                  variant="primary"
                  className="top-translate-button"
                  onClick={translate}
                  disabled={status === "translating"}
                  aria-busy={status === "translating"}
                >
                  <Send size={17} />{" "}
                  {status === "translating" ? "Translating…" : "Translate"}
                </ActionButton>
              </div>

              <div className="language-bar">
                <label className="language-control">
                  <span>From</span>
                  <div className="select-wrap">
                    <select
                      value={sourceLanguage}
                      onChange={event =>
                        setSourceLanguage(event.target.value as Language)
                      }
                      aria-label="Source language"
                    >
                      {LANGUAGES.map(language => (
                        <option key={language} value={language}>
                          {selectLabel(language)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={17} aria-hidden="true" />
                  </div>
                </label>
                <ActionButton
                  variant="icon"
                  className="swap-button"
                  type="button"
                  onClick={swapLanguages}
                  aria-label={`Swap ${sourceLanguage} and ${targetLanguage}`}
                  title="Swap languages"
                >
                  <ArrowDownUp size={18} />
                </ActionButton>
                <label className="language-control">
                  <span>To</span>
                  <div className="select-wrap">
                    <select
                      value={targetLanguage}
                      onChange={event =>
                        setTargetLanguage(event.target.value as Language)
                      }
                      aria-label="Target language"
                    >
                      {LANGUAGES.map(language => (
                        <option key={language} value={language}>
                          {selectLabel(language)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={17} aria-hidden="true" />
                  </div>
                </label>
              </div>

              <div className="translation-grid">
                <div className="language-panel input-panel">
                  <div className="panel-heading">
                    <span className="panel-language">{sourceLanguage}</span>
                  </div>
                  <textarea
                    value={sourceText}
                    maxLength={500}
                    onChange={event => {
                      setSourceText(event.target.value);
                      setStatus("idle");
                    }}
                    onKeyDown={event => {
                      if (
                        (event.metaKey || event.ctrlKey) &&
                        event.key === "Enter"
                      )
                        translate();
                    }}
                    placeholder="Type something to translate..."
                    aria-label={`Text in ${sourceLanguage}`}
                    aria-describedby="source-character-count"
                  />
                  <div className="input-footer">
                    <span id="source-character-count">
                      {sourceText.length}/500 characters
                    </span>
                    <ActionButton
                      variant="quiet"
                      className="mini-action"
                      type="button"
                      onClick={() => {
                        setSourceText("");
                        setResult("");
                        setStatus("idle");
                      }}
                      aria-label="Clear input"
                    >
                      <RotateCcw size={14} /> Clear
                    </ActionButton>
                  </div>
                </div>

                <div className="language-panel output-panel">
                  <div className="panel-heading">
                    <span className="panel-language output-tag">
                      {targetLanguage}
                    </span>
                  </div>
                  <div
                    className={`translation-result status-${status} ${status === "fallback" ? "is-fallback" : ""} ${targetLanguage === "Tulu" && status !== "fallback" ? "tulu-script" : ""}`}
                    role="status"
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    {status === "translating" ? (
                      <span
                        className="loading-line"
                        role="img"
                        aria-label="Translating"
                      >
                        <span />
                        <span />
                        <span />
                      </span>
                    ) : result ? (
                      displayText(result, targetLanguage)
                    ) : (
                      "Your translation will appear here."
                    )}
                  </div>
                  <div className="result-footer">
                    <span className="result-note">
                      {translationNote ? (
                        translationNote
                      ) : status === "fallback" ? (
                        <>
                          <Lightbulb size={14} /> Try an example below
                        </>
                      ) : (
                        (activePhrase?.note ?? "Translation result")
                      )}
                    </span>
                    <div className="result-actions">
                      <ActionButton
                        variant="icon"
                        className={`icon-action ${isListening ? "is-active" : ""}`}
                        type="button"
                        onClick={listen}
                        aria-label="Listen to translation"
                        aria-pressed={isListening}
                        title="Listen"
                      >
                        <Volume2 size={17} />
                      </ActionButton>
                      <ActionButton
                        variant="copy"
                        className={copiedKind === "unicode" ? "is-active" : ""}
                        type="button"
                        onClick={() => copyResult("unicode")}
                        disabled={!result || status === "fallback"}
                        aria-label="Copy Unicode translation"
                        title="Copy original Unicode translation"
                      >
                        {copiedKind === "unicode" ? (
                          <Check size={14} />
                        ) : (
                          <Clipboard size={14} />
                        )}{" "}
                        Unicode
                      </ActionButton>
                      <ActionButton
                        variant="copy"
                        className={copiedKind === "pingara" ? "is-active" : ""}
                        type="button"
                        onClick={() => copyResult("pingara")}
                        disabled={
                          targetLanguage !== "Tulu" ||
                          !result ||
                          status === "fallback"
                        }
                        aria-label="Copy Pingara-formatted translation"
                        title="Copy Pingara-formatted text"
                      >
                        {copiedKind === "pingara" ? (
                          <Check size={14} />
                        ) : (
                          <Clipboard size={14} />
                        )}{" "}
                        Pingara
                      </ActionButton>
                    </div>
                  </div>
                  {voiceMessage && (
                    <p className="voice-status" role="status">
                      {voiceMessage}
                    </p>
                  )}
                  <details className="debug-panel">
                    <summary>Text representations</summary>
                    <div className="debug-row">
                      <span>Raw Unicode</span>
                      <code>{result || "—"}</code>
                    </div>
                    <div className="debug-row">
                      <span>Pingara output</span>
                      <code>
                        {result && targetLanguage === "Tulu"
                          ? displayText(result, targetLanguage)
                          : "—"}
                      </code>
                    </div>
                  </details>
                </div>
              </div>

              <div className="translate-row">
                <span className="shortcut-hint">
                  <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd> to translate
                </span>
                <span className="translate-status">
                  Online translation; Kodava model with dictionary backup
                </span>
              </div>
            </section>

            <section
              id="phrases"
              className="phrase-section"
              aria-labelledby="phrases-title"
            >
              <div className="section-heading-row">
                <div>
                  <h2 id="phrases-title">Try a common phrase</h2>
                  <p className="section-description">
                    Start with one of these examples.
                  </p>
                </div>
                <ActionButton
                  variant="quiet"
                  className="text-button"
                  type="button"
                  onClick={() => setShowAllExamples(!showAllExamples)}
                >
                  {showAllExamples ? "Show less" : "Show all"}{" "}
                  <ChevronDown
                    size={16}
                    className={showAllExamples ? "rotate-chevron" : ""}
                  />
                </ActionButton>
              </div>
              {sourceLanguage === "Kodava" || targetLanguage === "Kodava" ? (
                <p className="section-description">
                  Example phrase cards are available for the English, Kannada,
                  and Tulu translation paths.
                </p>
              ) : (
                <div className="phrase-grid">
                  {visibleExamples.map((phrase, index) => (
                    <button
                      key={phrase.english}
                      type="button"
                      className="phrase-card"
                      onClick={() => useExample(phrase)}
                    >
                      <span className="phrase-number">0{index + 1}</span>
                      <span
                        className={`phrase-main ${sourceLanguage === "Tulu" ? "tulu-script" : ""}`}
                      >
                        {displayText(
                          getPhraseValue(phrase, sourceLanguage),
                          sourceLanguage
                        )}
                      </span>
                      <span className="phrase-arrow">↗</span>
                      <span className="phrase-note">{phrase.note}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section
              id="about"
              className="about-strip"
              aria-label="About this translator"
            >
              <div className="about-copy">
                <p className="section-kicker">ABOUT NLLB BASED TRANSLATOR</p>
                <h2>Language tools for everyday use.</h2>
                <p>
                  NLLB Based Translator brings together online Tulu translation,
                  English-to-Kodava support through your model with a MongoDB
                  dictionary backup, and practical alphabet references. Tulu
                  text retains its Pingara rendering support.
                </p>
              </div>
              <div className="about-stat">
                <span className="stat-number">04</span>
                <span>
                  language options
                  <br />
                  in the workspace
                </span>
              </div>
            </section>
          </>
        ) : (
          <AlphabetCharts />
        )}

        <footer className="site-footer">
          <div className="footer-brand">
            <span className="brand-mark">
              <Leaf size={16} />
            </span>{" "}
            NLLB Based Translator
          </div>
          <span>Made for curious conversations · 2026</span>
          <a href="#top">Back to top ↑</a>
        </footer>
      </main>
    </div>
  );
}
