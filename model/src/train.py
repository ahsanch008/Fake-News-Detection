import os
import json
from pathlib import Path
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, precision_recall_fscore_support
import joblib

from preprocess import preprocess_text

def load_dataset(csv_path: str) -> pd.DataFrame:
    df = pd.read_csv(csv_path)
    return df

def prepare_text(df: pd.DataFrame) -> pd.Series:
    title = df.get('title')
    text = df.get('text')
    s = (title.fillna('') + ' ' + text.fillna('')).astype(str)
    s = s.apply(preprocess_text)
    return s

def to_int_label(v):
    s = str(v).strip().lower()
    if s in ('real', 'true', '0'):
        return 0
    if s in ('fake', 'false', '1'):
        return 1
    return None

def prepare_labels(df: pd.DataFrame) -> pd.Series:
    y = df.get('label')
    if y.dtype == 'O':
        mapped = y.map(to_int_label)
        if mapped.isnull().any():
            try:
                mapped = y.astype(int)
            except Exception:
                raise ValueError('Unsupported label values')
        y = mapped
    return y.astype(int)

def evaluate(y_true, y_pred):
    acc = accuracy_score(y_true, y_pred)
    precision, recall, f1, _ = precision_recall_fscore_support(y_true, y_pred, average='binary', zero_division=0)
    return {'accuracy': float(acc), 'precision': float(precision), 'recall': float(recall), 'f1': float(f1)}

def main():
    default_csv = str(Path(__file__).resolve().parents[1] / 'WELFake_Dataset.csv')
    csv_path = os.environ.get('WELFAKE_CSV', default_csv)
    df = load_dataset(csv_path)

    X = prepare_text(df)
    y = prepare_labels(df)

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    vectorizer = TfidfVectorizer(stop_words='english', ngram_range=(1, 2), max_features=50000, min_df=2, max_df=0.95)
    X_train_t = vectorizer.fit_transform(X_train)
    X_test_t = vectorizer.transform(X_test)

    models = {}
    metrics = {}

    nb = MultinomialNB()
    nb.fit(X_train_t, y_train)
    pred_nb = nb.predict(X_test_t)
    metrics['MultinomialNB'] = evaluate(y_test, pred_nb)
    models['MultinomialNB'] = nb

    lr = LogisticRegression(max_iter=200, solver='liblinear')
    lr.fit(X_train_t, y_train)
    pred_lr = lr.predict(X_test_t)
    metrics['LogisticRegression'] = evaluate(y_test, pred_lr)
    models['LogisticRegression'] = lr

    best_name = max(metrics.keys(), key=lambda k: metrics[k]['f1'])
    best_model = models[best_name]

    root = Path(__file__).resolve().parents[1]
    out_dir = root / 'saved_models'
    out_dir.mkdir(parents=True, exist_ok=True)

    joblib.dump(best_model, out_dir / 'model.pkl')
    joblib.dump(vectorizer, out_dir / 'vectorizer.pkl')
    with open(out_dir / 'metrics.json', 'w', encoding='utf-8') as f:
        json.dump({'csv_path': csv_path, 'best_model': best_name, 'metrics': metrics}, f, indent=2)

    print(json.dumps({'best_model': best_name, 'metrics': metrics}, indent=2))

if __name__ == '__main__':
    main()
