import re
import nltk
from nltk.stem import WordNetLemmatizer
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS

URL_REGEX = re.compile(r'https?://\S+|www\.\S+')
HTML_TAG_REGEX = re.compile(r'<[^>]+>')
NON_ALPHA_REGEX = re.compile(r'[^a-zA-Z\s]')

_lemmatizer = None

def _ensure_nltk():
    global _lemmatizer
    if _lemmatizer is None:
        try:
            _lemmatizer = WordNetLemmatizer()
            _lemmatizer.lemmatize('cars')
        except LookupError:
            nltk.download('wordnet', quiet=True)
            nltk.download('omw-1.4', quiet=True)
            _lemmatizer = WordNetLemmatizer()
    return _lemmatizer

def clean_text(text: str) -> str:
    if not isinstance(text, str):
        return ''
    x = text.lower()
    x = HTML_TAG_REGEX.sub(' ', x)
    x = URL_REGEX.sub(' ', x)
    x = NON_ALPHA_REGEX.sub(' ', x)
    x = re.sub(r'\s+', ' ', x).strip()
    return x

def preprocess_text(text: str) -> str:
    x = clean_text(text)
    lemmatizer = _ensure_nltk()
    tokens = re.findall(r'[a-zA-Z]+', x)
    out = []
    for t in tokens:
        tl = lemmatizer.lemmatize(t)
        if tl and tl not in ENGLISH_STOP_WORDS:
            out.append(tl)
    return ' '.join(out)

