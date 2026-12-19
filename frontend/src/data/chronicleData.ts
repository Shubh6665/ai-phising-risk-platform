export type ArtifactTone = "green" | "amber";
export type ArtifactLayout = "wide" | "half";

export type StoryParagraph = string;

export interface ArchitectureArtifact {
  type: "architecture";
  layout?: ArtifactLayout;
}

export interface LlmArtifact {
  type: "llm";
  layout?: ArtifactLayout;
  prompt: string;
  reply: string[];
  call: string;
  verdict: "ADOPTED" | "MODIFIED" | "REJECTED";
  tone: ArtifactTone;
}

export interface ScratchArtifact {
  type: "scratch";
  layout?: ArtifactLayout;
  initial: string;
  refined: string;
  note: string;
}

export interface TerminalArtifact {
  type: "terminal";
  layout?: ArtifactLayout;
  command: string;
  source: string;
  lines: { text: string; tone: "pass" | "warn" | "error" | "plain" }[];
}

export interface MetricArtifact {
  label: string;
  score: number;
  value: string;
  detail: string;
  errors?: string;
  chosen?: boolean;
}

export interface TradeoffArtifact {
  type: "tradeoff";
  layout?: ArtifactLayout;
  title: string;
  metrics: MetricArtifact[];
  why: string;
  next: string;
}

export interface DeltaMetric {
  label: string;
  before: number;
  after: number;
  kind: "count" | "score";
  digits?: number;
  direction: "higher" | "lower";
}

export interface DeltaTransition {
  from: string;
  to: string;
  metrics: DeltaMetric[];
}

export interface DeltaFact {
  label: string;
  value?: string;
  tone?: ArtifactTone;
  calculation?: { kind: "percentReduction"; before: number; after: number; digits?: number };
}

export interface DeltaArtifact {
  type: "delta";
  layout?: ArtifactLayout;
  title: string;
  source: string;
  transitions: DeltaTransition[];
  facts?: DeltaFact[];
  note?: string;
}

export interface SanitizerArtifact {
  type: "sanitizer";
  layout?: ArtifactLayout;
}

export interface TokenArtifact {
  type: "token";
  layout?: ArtifactLayout;
}

export interface SimulatorArtifact {
  type: "simulator";
  layout?: ArtifactLayout;
}

export interface CodeDiffLine {
  kind: "remove" | "add" | "context";
  text: string;
  prefix?: "PLAN" | "CODE" | "WHY";
}

export interface CodeDiffArtifact {
  type: "codeDiff";
  layout?: ArtifactLayout;
  title: string;
  source: string;
  lines: CodeDiffLine[];
  note: string;
}

export type ChronicleArtifact =
  | ArchitectureArtifact
  | LlmArtifact
  | ScratchArtifact
  | TerminalArtifact
  | TradeoffArtifact
  | DeltaArtifact
  | SanitizerArtifact
  | TokenArtifact
  | SimulatorArtifact
  | CodeDiffArtifact;

export interface ChronicleChapter {
  id: number;
  short: string;
  tag: string;
  headline: string;
  story: StoryParagraph[];
  learning: string;
  resources: string[];
  artifacts: ChronicleArtifact[];
}

export const CHRONICLE_CHAPTERS: ChronicleChapter[] = [
  {
    id: 0,
    short: "Setup",
    tag: "REPO SETUP",
    headline: "One process, with room to test each piece.",
    story: [
      "I started by sketching services before I had a request to serve. Kafka, a model service, a retrieval service, and an API looked tidy on a diagram; locally, they would have meant serialization, network failures, and several things to boot just to test one prediction.",
      "The actual workload was synchronous scikit-learn and PyTorch inference. I had no measurements showing a worker queue would help, so I stopped treating infrastructure as a substitute for a latency profile. The first useful constraint was simpler: make each responsibility easy to replace in a test.",
      "I split `src/` into `data`, `features`, `models`, `rag`, `agent`, `api`, and `db`, but kept one deployable. FastAPI `lifespan()` loads shared objects once onto `app.state`; the graph also accepts its embedder and language-model clients as dependencies. Tests can swap collaborators without crossing a process boundary.",
      "That gave me the separation I wanted without paying a network tax on every call. I left Celery and Kafka out on purpose. If profiling shows that inference blocks too many requests, I can move that one workload behind a queue instead of distributing the whole application on day one.",
    ],
    learning: "A single process does not require a single tangled module. Put lifecycle-owned dependencies behind `app.state` and inject collaborators into the graph: tests get replaceable boundaries without RPC, serialization, or broker setup.",
    resources: ["src/ package layout", "FastAPI lifespan", "pytest fixtures", "README verification commands"],
    artifacts: [
      { type: "architecture", layout: "wide" },
      {
        type: "llm",
        layout: "wide",
        prompt: "I'm building this alone. Inference is synchronous PyTorch + sklearn. What do Kafka and separate model/RAG services actually buy me today?",
        reply: [
          "Independent deploys are real, but so are RPC failures, serialization, and more local services to boot.",
          "Keep one deployable until traffic or team ownership gives you a measured reason to split it.",
        ],
        call: "MY CALL → Kept one deployable and strict package boundaries. I'll add a worker only if profiling says inference is blocking requests.",
        verdict: "MODIFIED",
        tone: "amber",
      },
    ],
  },
  {
    id: 1,
    short: "Data",
    tag: "DATA FORENSICS",
    headline: "The strangest bugs were hiding in the email text.",
    story: [
      "One CSV had a `sender` column; another had `date` and `urls`; the schemas did not line up. The dangerous part was not a pandas exception. `Nazario` is entirely phishing, so a model could learn which collection a row came from and look accurate without learning what a phishing message looks like.",
      "I changed the loader to read just `subject`, `body`, and `label` from six corpora: `CEAS_08`, `Enron`, `Ling`, `Nazario`, `Nigerian_Fraud`, and `SpamAssasin`. `source` stays as trace metadata, outside the model inputs. The cleaning pass took 82,486 raw rows to 82,249; exactly 237 cleaned duplicates disappeared.",
      "Then the text itself fought back. A blanket tag regex would erase `<http://...>` as if it were markup, and stripping an anchor would throw away the destination URL. I kept known-tag matching, extracted `<a href>` targets first, repaired cp1252 mojibake one sequence at a time, and decoded only entities ending in `;`.",
      "After cleaning and global deduplication, I made the label-stratified 70/15/15 split: 57,574 train, 12,337 validation, and 12,338 test. The manifest locks the result, and the split checks that text never crosses partitions. This is boring plumbing, but leakage here would make every later score a story about the dataset rather than the classifier.",
    ],
    learning: "Text cleanup is part of the feature contract. Quoted-printable markers collide with ordinary text, deleting `U+FFFD` can glue words together, and `&copy` without `;` can corrupt `?a=1&copy=2`. Repair only sequences you can prove are mojibake; leave ambiguous bytes alone.",
    resources: ["src/data/loader.py", "src/data/preprocessor.py", "src/data/splitter.py", "SHA-256 data manifest"],
    artifacts: [
      {
        type: "delta",
        layout: "wide",
        title: "The corpus after cleaning",
        source: "docs/distilbert-step2-report.json · data_manifest",
        transitions: [{
          from: "RAW CSV ROWS",
          to: "CLEAN + DEDUPED",
          metrics: [{ label: "Rows remaining", before: 82486, after: 82249, kind: "count", direction: "lower" }],
        }],
        facts: [{ label: "Train / validation / test text overlap", value: "0", tone: "green" }],
        note: "82,486 − 82,249 = 237 rows removed by clean-text deduplication. Split sizes: 57,574 / 12,337 / 12,338.",
      },
      { type: "sanitizer", layout: "wide" },
      {
        type: "llm",
        layout: "wide",
        prompt: "Nazario is 100% phishing, Enron has a different schema, and only some files have `sender` or `date`. If I leave those columns in, the model can just memorize the source, right?",
        reply: [
          "Right. A source-correlated field can look predictive while saying nothing about the message itself.",
          "Load the shared `subject` / `body` / `label` contract; keep `source` for traceability, not features.",
        ],
        call: "MY CALL → Dropped sender, receiver, date, and URL columns from model input. `source` stays trace metadata only.",
        verdict: "ADOPTED",
        tone: "green",
      },
      {
        type: "terminal",
        layout: "wide",
        command: ".venv/bin/pytest tests/test_data/ -q",
        source: "Recorded suite summary · tests/test_data/",
        lines: [
          { text: "38 passed", tone: "pass" },
          { text: "82,486 raw → 82,249 cleaned rows", tone: "plain" },
          { text: "57,574 train · 12,337 validation · 12,338 test", tone: "plain" },
          { text: "Exact-text duplicates rejected before split", tone: "pass" },
        ],
      },
    ],
  },
  {
    id: 2,
    short: "Features",
    tag: "FEATURE ENGINEERING",
    headline: "Ten features, and the network stays unplugged.",
    story: [
      "I wanted a fast baseline before spending GPU time. My first mental picture of URL analysis involved opening links, but that would make one prediction depend on DNS, a remote server, and whatever happened to be running at that address. A dead phishing domain should not make feature extraction hang.",
      "The useful signals were already in the message. I built five text counts—word count, average word length, uppercase ratio, exclamation count, and phishing-keyword count—and five URL measurements: count, HTTPS count, longest length, maximum hostname-dot count, and IP-literal presence.",
      "`extract_features()` combines subject and body, then calls the text and URL extractors for each row. There is no `fit()` step and no corpus-wide statistic to accidentally learn from validation data. `urlsplit` reads URL structure and `ipaddress` recognizes literal IP hosts; neither needs a socket.",
      "I also made the output schema fixed when the input batch is empty, because an empty frame should not quietly change column types or order. The result is deliberately plain: ten numeric columns, zero DNS lookups, zero HTTP requests. A parser-aware URL tokenizer is still a possible refinement; fetching pages is not part of this feature contract.",
    ],
    learning: "Stateless per-row features make training and serving easier to reason about: the same input yields the same ten columns, with no corpus state to leak across splits. Offline URL parsing also avoids latency on dead hosts and avoids sending a victim's lookup to DNS.",
    resources: ["src/features/feature_pipeline.py", "text_features.py", "url_features.py", "urllib.parse.urlsplit"],
    artifacts: [
      { type: "architecture", layout: "wide" },
      {
        type: "scratch",
        layout: "half",
        initial: "URL → fetch the page → inspect the response",
        refined: "text + regex URLs → urlsplit → ipaddress → 10 numeric columns",
        note: "5 text features + 5 URL features · DNS calls = 0 · HTTP calls = 0",
      },
      {
        type: "terminal",
        layout: "half",
        command: ".venv/bin/pytest tests/test_features/ -q",
        source: "Recorded suite summary · tests/test_features/",
        lines: [
          { text: "14 passed", tone: "pass" },
          { text: "FEATURE_NAMES: 10 numeric columns", tone: "plain" },
          { text: "Output shape: DataFrame (1, 10)", tone: "plain" },
          { text: "Outbound DNS / HTTP calls: 0", tone: "pass" },
        ],
      },
    ],
  },
  {
    id: 3,
    short: "ML",
    tag: "CLASSICAL ML",
    headline: "Class weighting was not the recall button I expected.",
    story: [
      "I thought `class_weight='balanced'` was the obvious phishing setting. Missing a phishing email feels worse than flagging a legitimate one, so I expected the weighted models to trade some precision for better recall. I ran Logistic Regression and Random Forest both ways instead of letting that instinct decide.",
      "The results went the other way. Balanced Logistic Regression missed 408 more phishing emails than its unweighted run; balanced Random Forest missed 22 more. It cut false positives, but the changed class weights moved the decision boundary in a direction that hurt the metric I was trying to protect.",
      "I used five-fold stratified CV with seed 42 for the comparison, then chose against the same 12,337-row validation partition. The unweighted 200-tree Random Forest at `max_depth=12` finished at F1 0.8640 and ROC-AUC 0.9413, just ahead of balanced RF at F1 0.8635. That gap is small; the error counts made the tradeoff easier to explain.",
      "Only after choosing did I refit on 69,911 train-plus-validation rows and evaluate the 12,338-row holdout once: F1 0.8665, precision 0.9068, recall 0.8297, ROC-AUC 0.9417. I kept that test set closed after the run. The artifact also fingerprints five preprocessing and feature files, so a code or scikit-learn version mismatch fails closed instead of silently changing what the saved forest means.",
    ],
    learning: "Class weights change the loss and therefore the fitted boundary; they do not promise better minority recall at the threshold you actually use. A serialized estimator is only half an artifact: the feature order, preprocessing code, and runtime version are part of its contract too.",
    resources: ["docs/classical_ml_development.json", "docs/evaluation_results.md", "scripts/finalize_classical_ml.py", "seed 42"],
    artifacts: [
      {
        type: "delta",
        layout: "wide",
        title: "LR → RF · unweighted validation runs",
        source: "docs/evaluation_results.md · same validation partition",
        transitions: [{
          from: "LOGISTIC REGRESSION",
          to: "RANDOM FOREST",
          metrics: [
            { label: "F1", before: 0.729483282674772, after: 0.8640143486059025, kind: "score", digits: 4, direction: "higher" },
            { label: "False positives", before: 1751, after: 567, kind: "count", direction: "lower" },
            { label: "Missed phishing", before: 1720, after: 1101, kind: "count", direction: "lower" },
          ],
        }],
        note: "The values above are validation results. Balanced LR added 408 false negatives; balanced RF added 22, relative to its unweighted counterpart.",
      },
      {
        type: "tradeoff",
        layout: "wide",
        title: "Four candidates · validation F1",
        metrics: [
          { label: "LR · unweighted", score: 0.729483282674772, value: "0.7295", detail: "ROC-AUC 0.7847", errors: "1,751 FP · 1,720 FN" },
          { label: "LR · balanced", score: 0.7036732004612091, value: "0.7037", detail: "Recall 0.6675", errors: "+408 missed positives" },
          { label: "RF · balanced", score: 0.863454143827211, value: "0.8635", detail: "ROC-AUC 0.9409", errors: "+22 missed positives" },
          { label: "RF · unweighted", score: 0.8640143486059025, value: "0.8640", detail: "ROC-AUC 0.9413", errors: "567 FP · 1,101 FN", chosen: true },
        ],
        why: "It had the top validation F1. Weighting reduced alarms, but did not improve the selected score.",
        next: "Keep the holdout locked until the final, one-time evaluation.",
      },
      {
        type: "terminal",
        layout: "wide",
        command: ".venv/bin/python -m scripts.finalize_classical_ml",
        source: "docs/evaluation_results.md · final held-out result",
        lines: [
          { text: "DEV REFIT: 69,911 rows · HOLDOUT: 12,338 rows", tone: "plain" },
          { text: "F1 0.8665 · ROC-AUC 0.9417 · Precision 0.9068 · Recall 0.8297", tone: "pass" },
          { text: "[[TN=5392, FP=546], [FN=1090, TP=5310]]", tone: "plain" },
          { text: "One-time test evaluation · artifact code-drift fingerprints", tone: "pass" },
        ],
      },
    ],
  },
  {
    id: 4,
    short: "DistilBERT",
    tag: "DEEP NLP",
    headline: "F1 kept climbing; the validation loss raised a flag.",
    story: [
      "The ten handcrafted features were supposed to be the cheap answer. Then a TF-IDF vocabulary of 1,064,372 unigrams and bigrams pushed validation F1 to 0.9856, versus 0.8640 for the Random Forest. False negatives fell from 1,101 to 84 on the same split. Word context was doing far more work than my ten counts could.",
      "DistilBERT improved the validation number again, but token length was the part I had not thought through. The audit found 14,263 of 57,574 training emails over 512 tokens—24.77%—and right truncation cut 15,485,613 tokens from their tails. URLs often live at the end of a message, so this was not an abstract tokenizer statistic.",
      "There was a second warning in the training report: validation loss rose from 0.0254486 after epoch one to 0.0316936 after epoch three, while F1 rose from 0.9923521 to 0.9949239. Better thresholded F1 did not mean better-calibrated probabilities. I kept the caveat instead of using the headline metric to declare the model solved.",
      "I stayed at the model's 512-position limit on the Kaggle T4 and kept URL extraction on the full email outside the transformer. Validation ended at F1 0.9949, with 35 false positives and 30 false negatives; reloading the Hub checkpoint changed outputs by at most 1.19e-7. Calibration and source/time generalization still need their own development-only study.",
    ],
    learning: "A threshold metric can improve while probability quality gets worse: F1 only checks labels after a cutoff, while validation loss still penalizes confident mistakes. Right truncation also creates a coverage boundary, so the full-body URL feature path catches evidence the 512-token encoder never sees.",
    resources: ["docs/distilbert-step2-report.json", "docs/evaluation_results.md", "notebooks/02_nlp_training.ipynb", "HF reload check"],
    artifacts: [
      {
        type: "delta",
        layout: "wide",
        title: "Two representation jumps · validation only",
        source: "docs/evaluation_results.md · same validation partition",
        transitions: [
          {
            from: "HANDCRAFTED RF",
            to: "TF-IDF + LR",
            metrics: [
              { label: "F1", before: 0.8640143486059025, after: 0.9856429463171036, kind: "score", digits: 4, direction: "higher" },
              { label: "False positives", before: 567, after: 100, kind: "count", direction: "lower" },
              { label: "Missed phishing", before: 1101, after: 84, kind: "count", direction: "lower" },
            ],
          },
          {
            from: "TF-IDF + LR",
            to: "DISTILBERT",
            metrics: [
              { label: "F1", before: 0.9856429463171036, after: 0.994924, kind: "score", digits: 4, direction: "higher" },
              { label: "False positives", before: 100, after: 35, kind: "count", direction: "lower" },
              { label: "Missed phishing", before: 84, after: 30, kind: "count", direction: "lower" },
            ],
          },
        ],
        facts: [{ label: "RF → DistilBERT total FN reduction", calculation: { kind: "percentReduction", before: 1101, after: 30, digits: 1 }, tone: "green" }],
        note: "The comparisons share a validation split; the held-out test was not used here. DistilBERT: 35 FP / 30 FN.",
      },
      { type: "token", layout: "wide" },
      {
        type: "tradeoff",
        layout: "wide",
        title: "Validation F1 · feature to language models",
        metrics: [
          { label: "Handcrafted RF", score: 0.8640143486059025, value: "0.8640", detail: "10 numeric features", errors: "567 FP · 1,101 FN" },
          { label: "TF-IDF + LR", score: 0.9856429463171036, value: "0.9856", detail: "1,064,372 terms", errors: "100 FP · 84 FN" },
          { label: "DistilBERT", score: 0.994924, value: "0.9949", detail: "512 tokens · 3 epochs", errors: "35 FP · 30 FN", chosen: true },
        ],
        why: "The validation F1 rose at each step; the input representations also changed, so this is not a controlled model-only comparison.",
        next: "Check calibration and source/time generalization without spending the locked holdout.",
      },
      {
        type: "llm",
        layout: "wide",
        prompt: "14,263 training emails run past 512 tokens. Validation loss got worse while F1 went up. Is raising `max_length` actually worth it on this T4?",
        reply: [
          "Not without changing the model's position limit and paying for longer sequences in VRAM and training time.",
          "Keep 512, report the 24.77% tail, and handle full-message URL signals outside the transformer.",
        ],
        call: "MY CALL → Kept 512. The full-body URL extractor sees the tail; the rising loss stays documented as a calibration warning.",
        verdict: "MODIFIED",
        tone: "amber",
      },
    ],
  },
  {
    id: 5,
    short: "Ensemble",
    tag: "ENSEMBLE & GOVERNANCE",
    headline: "The score is deterministic; the cost is visible.",
    story: [
      "I did not want an LLM deciding whether an email was Low, Medium, High, or Critical. Provider output can change with a prompt, a model update, or an outage; a security score should not. So the language model stays downstream, where it can explain evidence but cannot edit the numbers.",
      "The ensemble combines Random Forest and DistilBERT signals with two explicit rules. Its plan-derived formula is `(0.40 × ml + 0.40 × nlp) × 100 + rule_bonus`, with up to 20 rule points and a cap at 100. The thresholds are 40, 60, and 80. Those coefficients came from the project plan; they were not tuned by an experiment.",
      "On 12,337 validation rows, DistilBERT alone had 30 false negatives and 35 false positives. The ensemble had 24 and 64. That is six fewer missed phishing messages and 29 more false alarms; recall moves from 0.9953125 to 0.9962500, a +0.0009375 change (about +0.0010 at four decimals). I would rather show that bill than hide it in an aggregate score.",
      "I label the result an application triage score, not a probability. Escalation is another deterministic rule: score at least 60, or ML/NLP disagreement greater than 0.30. I left calibration out of this build. If I revisit the tier meaning, I need a development-only calibration study before touching the locked test set.",
    ],
    learning: "A weighted score is not calibrated just because its inputs are probabilities. Keeping the formula and escalation rules in Python means an LLM outage or changed response cannot move the verdict; calibration is a separate statistical job, not a wording change.",
    resources: ["src/models/ensemble.py", "src/agent/state.py", "docs/ensemble-step5-report.json", "docs/evaluation_results.md"],
    artifacts: [
      {
        type: "delta",
        layout: "wide",
        title: "A recall gain with an explicit alarm cost",
        source: "docs/ensemble-step5-report.json + docs/evaluation_results.md",
        transitions: [{
          from: "DISTILBERT",
          to: "RF + DISTILBERT + RULES",
          metrics: [
            { label: "Recall", before: 0.9953125, after: 0.99625, kind: "score", digits: 7, direction: "higher" },
            { label: "Missed phishing", before: 30, after: 24, kind: "count", direction: "lower" },
            { label: "False positives", before: 35, after: 64, kind: "count", direction: "lower" },
          ],
        }],
        facts: [{ label: "Rounded recall headline", value: "99.53% → 99.63% · +0.0010 at 4 dp", tone: "green" }],
        note: "Exact recall delta from the report's confusion matrices: 6 / 6,400 = +0.0009375. The 29 added false positives are shown in red.",
      },
      { type: "simulator", layout: "wide" },
      {
        type: "scratch",
        layout: "wide",
        initial: "LLM picks the final risk tier",
        refined: "score = min((0.40 × ml + 0.40 × nlp) × 100 + rule_bonus, 100)",
        note: "+10 per active rule (two rules) · thresholds at 40 / 60 / 80 · application score, not calibrated probability",
      },
      {
        type: "tradeoff",
        layout: "wide",
        title: "Validation · n = 12,337",
        metrics: [
          { label: "DistilBERT", score: 0.9953125, value: "Recall 99.53125%", detail: "Validation", errors: "30 FN · 35 FP" },
          { label: "RF + BERT + rules", score: 0.99625, value: "Recall 99.625%", detail: "Validation", errors: "24 FN · 64 FP", chosen: true },
        ],
        why: "Six fewer misses cost 29 extra false positives. This is a security-first application score, not a probability.",
        next: "Evaluate calibration on development data before changing how tiers are interpreted.",
      },
    ],
  },
  {
    id: 6,
    short: "API + DB",
    tag: "FASTAPI & POSTGRES",
    headline: "The database gets a fingerprint, not an inbox.",
    story: [
      "The API needed a record that an analysis happened, but I did not want Postgres to become a second mailbox. The schema has no subject, body, or URL columns. `hash_email_text()` cleans the message and stores a SHA-256 digest alongside the scores and request metadata, so the same normalized text can be correlated without copying its contents into the audit row.",
      "That hash is still deterministic, so I would not call it anonymization: someone with a candidate email can hash it and compare. The useful boundary is narrower and concrete—the database does not retain raw message text. The rest of the row records model probabilities, rule signals, score, classification, request ID, and timestamp.",
      "`lifespan()` loads the model, database engine, embedder, and graph once and puts them on `app.state`. `RequestIDAndLoggingMiddleware` binds the request ID to structlog and returns `X-Request-ID`; logs can follow a request without printing its email. On Neon, `pool_pre_ping=True` checks pooled connections before handing them to a request, which matters when serverless connections have gone stale.",
      "Persistence errors roll back and become `DatabasePersistenceError`, which maps to HTTP 500. That is intentional: a caller must not see a successful analysis when the required audit write failed. One testing wrinkle is that `TestClient` enters app lifespan; API fixtures create fresh clients, so heavyweight startup can explain much of the recorded 230.05-second suite runtime rather than representing request latency.",
    ],
    learning: "A hash reduces what the database stores; it does not make low-entropy input anonymous. Application lifespan is also a resource boundary: tests that repeatedly enter it may pay model startup costs, while production requests reuse loaded objects. Measure startup and request latency separately.",
    resources: ["src/api/app.py · lifespan", "src/api/middleware.py", "src/db/models.py", "src/db/repository.py"],
    artifacts: [
      { type: "architecture", layout: "wide" },
      {
        type: "terminal",
        layout: "wide",
        command: ".venv/bin/pytest tests/test_api/ -q",
        source: "Recorded suite summaries · tests/test_api/ and tests/test_db/",
        lines: [
          { text: "tests/test_api/ ........ 44 passed", tone: "pass" },
          { text: "Related DB suite · tests/test_db/ ...... 6 passed", tone: "pass" },
          { text: "analysis_results: email_hash + signals + probabilities + score + metadata", tone: "plain" },
          { text: "Raw subject / body / URL columns: absent", tone: "pass" },
          { text: "DatabasePersistenceError → HTTP 500", tone: "warn" },
          { text: "RequestIDAndLoggingMiddleware → X-Request-ID", tone: "plain" },
        ],
      },
    ],
  },
  {
    id: 7,
    short: "RAG",
    tag: "GROUNDED RETRIEVAL",
    headline: "The embedder had a shorter memory than my plan.",
    story: [
      "My first chunking target was about 500 tokens. It was a planning guess, not a measurement, and I had not checked the actual encoder limit. The chunks could be stored intact in ChromaDB while the embedding model quietly ignored their tails; the index looking complete did not mean the vectors represented all of it.",
      "`all-MiniLM-L6-v2` has a 256-token context limit. That makes a long policy paragraph especially awkward: the heading and first few sentences can dominate the embedding while the useful qualification at the end never reaches the model. I also had to replace the Phase 7A mock policies with source-backed guidance rather than leave invented policy text in the retrieval path.",
      "I changed the implementation to markdown-aware chunks of 750 characters—about 180 tokens—with 120 characters of overlap. The four current documents yield 94 deterministic chunks, and retrieval asks ChromaDB for `RAG_TOP_K = 3` in cosine space. That size is a character budget chosen to sit under the token ceiling, not a claim that characters and tokens have a fixed ratio.",
      "The indexer removes existing chunks for a document before it upserts the current set, which is the right shape for repeatable indexing; its delete errors are caught, so I do not pretend stale cleanup cannot fail. If retrieval is unavailable, the analysis can still return HTTP 200 with `evidence_status=unavailable`. I left reranking out until retrieval evaluation gives me a reason to add it.",
    ],
    learning: "Chunk size has to be set against the embedder's real token limit, not just the vector-store document length. Stable chunk IDs and delete-before-upsert support idempotent reindexing, but swallowed delete errors mean that cleanup still deserves monitoring.",
    resources: ["src/rag/chunker.py", "src/rag/retriever.py", "NIST SP 800-61 Rev. 3", "MITRE ATT&CK v20 · CISA · OWASP"],
    artifacts: [
      {
        type: "codeDiff",
        layout: "wide",
        title: "Plan note → shipped chunk budget",
        source: "docs/PROJECT_FULL_TECHNICAL_BRIEF.md → src/rag/chunker.py",
        lines: [
          { kind: "context", prefix: "PLAN", text: "rough target: about 500 tokens per chunk (planning note, not old source code)" },
          { kind: "context", prefix: "WHY", text: "all-MiniLM-L6-v2 input ceiling: 256 tokens" },
          { kind: "add", prefix: "CODE", text: "DEFAULT_CHUNK_SIZE_CHARS = 750  # ~180 tokens" },
          { kind: "add", prefix: "CODE", text: "DEFAULT_CHUNK_OVERLAP_CHARS = 120" },
        ],
        note: "The old line is a documented planning target, not a previous Python constant. The values on the + lines are the current source constants.",
      },
      {
        type: "scratch",
        layout: "half",
        initial: "~~500-token chunks~~",
        refined: "750 chars (~180 tokens) → 120-char overlap → stable chunk IDs",
        note: "4 source-backed docs · 94 chunks · ChromaDB cosine · RAG_TOP_K = 3",
      },
      {
        type: "terminal",
        layout: "half",
        command: ".venv/bin/pytest tests/test_rag/ -q",
        source: "Recorded suite summary · tests/test_rag/",
        lines: [
          { text: "23 passed", tone: "pass" },
          { text: "4 documents · 94 indexed chunks", tone: "plain" },
          { text: "Embedder context: 256 tokens", tone: "plain" },
          { text: "Retrieval error → evidence_status=unavailable · API can return HTTP 200", tone: "warn" },
        ],
      },
    ],
  },
  {
    id: 8,
    short: "Agent",
    tag: "LANGGRAPH & AUDIT FIXES",
    headline: "One recoverable error was killing the explanation.",
    story: [
      "Audit B caught a bug that did not look dramatic in the graph: any entry in `tool_errors` could route straight to `END`. If ChromaDB failed for an otherwise valid request, the investigation still had model scores and URL observations, but the explanation step never ran. A recoverable tool failure had been treated like bad input.",
      "I traced it to `route_after_aggregation()` and changed the gate to ask whether input validation failed. The graph still stops for an invalid request; a downstream retrieval or policy error is recorded, then the explanation generator can work with whatever evidence remains. Retrieval also reuses `retrieved_evidence` already produced by the analysis service, avoiding a second embedding and vector query.",
      "The hosted-model boundary got the same close read. `build_minimized_investigation_prompt()` sends scores, a subject capped at 120 characters, at most five sanitized URL observations, and at most three evidence excerpts capped at 250 characters. The URL schema omits paths and query strings, and the raw email body never enters the prompt. Gemini is tried first, then Groq, then a deterministic explanation.",
      "The graph can explain a verdict, but it cannot set one. `compute_deterministic_escalation()` flags a score of at least 60 or ML/NLP divergence over 0.30; that calculation stays in Python. The recorded offline run finished with 235 passed in 230.05 seconds, zero failures, and zero skipped. I trust that suite more than a green demo because its provider and network dependencies are replaced or disabled.",
    ],
    learning: "A graph should branch on the condition that actually matters. Input validity is fatal; missing optional evidence is not. Treat email fields as untrusted data, minimize each prompt field before serialization, and keep security decisions outside the generative path.",
    resources: ["src/agent/graph.py", "src/agent/llm.py", "src/agent/state.py", "tests/test_agent/test_graph.py"],
    artifacts: [
      {
        type: "codeDiff",
        layout: "wide",
        title: "Audit B · route on invalid input, not recoverable tool noise",
        source: "src/agent/graph.py · commit 00b6d98 → current HEAD",
        lines: [
          { kind: "remove", text: 'if state.get("tool_errors"):' },
          { kind: "remove", text: "    return END" },
          { kind: "add", text: 'if not state.get("is_input_valid", True):' },
          { kind: "add", text: "    return END" },
          { kind: "add", text: 'for output in state.get("tool_outputs", []):' },
          { kind: "add", text: '    if output.get("tool") == "validate_input" and output.get("status") == "failed":' },
          { kind: "add", text: "        return END" },
          { kind: "context", text: 'return "generate_explanation"' },
        ],
        note: "The old condition is from the repository's prior Git version. `tests/test_agent/test_graph.py` now asserts that a ChromaDB timeout still produces a degraded explanation.",
      },
      { type: "architecture", layout: "wide" },
      {
        type: "llm",
        layout: "wide",
        prompt: "A valid request hit a ChromaDB error and got no explanation. Why are we routing on `tool_errors` instead of invalid input? Also, does the prompt include the email body?",
        reply: [
          "Only failed input validation should stop this route; a retrieval failure is recoverable.",
          "Send bounded findings and sanitized URL observations. Keep raw body text out of provider prompts.",
        ],
        call: "MY CALL → Changed the route gate and checked the prompt builder. Scores and escalation stay deterministic in Python; no raw body goes to Gemini or Groq.",
        verdict: "ADOPTED",
        tone: "green",
      },
      {
        type: "terminal",
        layout: "wide",
        command: ".venv/bin/pytest tests/ -q",
        source: "Recorded backend suite summary · README verification command",
        lines: [
          { text: "235 passed in 230.05s · 0 failures · 0 skipped", tone: "pass" },
          { text: "Offline suite · no live LLM / Hugging Face / database calls", tone: "pass" },
          { text: "Escalate: score >= 60 OR |ml_probability - nlp_probability| > 0.30", tone: "plain" },
          { text: "Gemini → Groq → deterministic degraded explanation", tone: "plain" },
        ],
      },
    ],
  },
];
