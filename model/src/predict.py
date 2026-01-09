import sys
import json
from pathlib import Path
import joblib
from preprocess import preprocess_text

def load_artifacts(base: Path):
    model = joblib.load(base / 'model.pkl')
    vectorizer = joblib.load(base / 'vectorizer.pkl')
    return model, vectorizer

def predict(text: str, base: Path):
    model, vectorizer = load_artifacts(base)
    cleaned = preprocess_text(text)
    X = vectorizer.transform([cleaned])
    y = model.predict(X)[0]
    if hasattr(model, 'predict_proba'):
        proba = model.predict_proba(X)[0]
        conf = float(max(proba))
    else:
        conf = None
    label = 'real' if int(y) == 0 else 'fake'
    return {'label': label, 'confidence': conf}

def main():
    base = Path(__file__).resolve().parents[1] / 'saved_models'
    if len(sys.argv) >= 2:
        text = ' '.join(sys.argv[1:])
    else:
        text = sys.stdin.read()
    res = predict(text, base)
    print(json.dumps(res))

if __name__ == '__main__':
    main()
