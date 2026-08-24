import { useRef, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/analyze";

function App() {
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  function handleFile(selectedFile) {
    setError("");
    setResult(null);

    if (!selectedFile) return;

    const allowedTypes = [
      "application/pdf",
      "image/png",
      "image/jpeg",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError(
        "Please upload a PDF, PNG, JPG, or JPEG file."
      );
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10 MB.");
      return;
    }

    setFile(selectedFile);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragActive(false);

    const droppedFile = event.dataTransfer.files?.[0];

    handleFile(droppedFile);
  }

  async function analyzeFile() {
    if (!file) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();

      formData.append("file", file);

      const response = await fetch(API_URL, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to analyze this document."
        );
      }

      setResult(data.data);
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "We couldn't analyze this file right now."
      );
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setFile(null);
    setResult(null);
    setError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <div className="app">
      {!result ? (
        <>
          <header className="hero">
            <div className="hero-inner">
              <div className="brand-row">
                <div className="brand-mark">A</div>

                <span>
                  CONTENT INTELLIGENCE
                </span>
              </div>

              <h1>
                Understand what your
                <br />
                <span>content is really saying.</span>
              </h1>

              <p className="hero-description">
                Upload a social post, document, or image.
                Extract the content and get a practical
                breakdown of its engagement potential.
              </p>

              <div className="hero-pills">
                <span>AI-assisted analysis</span>
                <span>PDF & image OCR</span>
                <span>Engagement signals</span>
              </div>
            </div>
          </header>

          <main className="container upload-container">
            <section className="upload-card">
              <div className="section-label">
                01 — UPLOAD CONTENT
              </div>

              <div className="upload-heading">
                <div>
                  <h2>Bring your content.</h2>

                  <p>
                    We'll extract the text and evaluate
                    the signals that influence engagement.
                  </p>
                </div>

                <div className="file-limit">
                  MAX 10 MB
                </div>
              </div>

              <div
                className={`drop-zone ${
                  dragActive ? "active" : ""
                }`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() =>
                  setDragActive(false)
                }
                onDrop={handleDrop}
                onClick={() =>
                  inputRef.current?.click()
                }
              >
                <div className="upload-symbol">
                  <span>↑</span>
                </div>

                <h3>
                  Drop your file here
                </h3>

                <p>
                  or click anywhere to browse
                </p>

                <div className="file-types">
                  PDF
                  <span>·</span>
                  PNG
                  <span>·</span>
                  JPG
                  <span>·</span>
                  JPEG
                </div>

                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  hidden
                  onChange={(event) =>
                    handleFile(
                      event.target.files?.[0]
                    )
                  }
                />
              </div>

              {file && (
                <div className="selected-file">
                  <div className="file-icon">
                    {file.type ===
                    "application/pdf"
                      ? "PDF"
                      : "IMG"}
                  </div>

                  <div className="file-info">
                    <strong>{file.name}</strong>

                    <span>
                      {(
                        file.size /
                        1024 /
                        1024
                      ).toFixed(2)}{" "}
                      MB · Ready to analyze
                    </span>
                  </div>

                  <button
                    className="remove-button"
                    onClick={(event) => {
                      event.stopPropagation();
                      reset();
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}

              {error && (
                <div className="error">
                  <span>!</span>
                  {error}
                </div>
              )}

              <button
                className="analyze-button"
                disabled={!file || loading}
                onClick={analyzeFile}
              >
                {loading ? (
                  <>
                    <span className="button-spinner" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    Analyze content
                    <span>→</span>
                  </>
                )}
              </button>

              {loading && (
                <div className="loading-box">
                  <div className="loading-line" />

                  <div>
                    <strong>
                      Analyzing your content
                    </strong>

                    <span>
                      Extracting text and calculating
                      engagement signals...
                    </span>
                  </div>
                </div>
              )}

              <div className="privacy-note">
                <span>◈</span>
                Your document is processed locally by
                this application.
              </div>
            </section>
          </main>
        </>
      ) : (
        <Results
          result={result}
          reset={reset}
        />
      )}

      <footer>
        <span>CONTENT INTELLIGENCE</span>
        <span>Social Media Content Analyzer</span>
        <span>Technical Assessment</span>
      </footer>
    </div>
  );
}

function Results({ result, reset }) {
  const analysis = result.analysis;

  const signals = analysis?.signals || {};

  return (
    <div className="results-page">
      <header className="results-topbar">
        <div className="results-brand">
          <div className="brand-mark">A</div>

          <div>
            <strong>
              CONTENT INTELLIGENCE
            </strong>

            <span>
              Social Media Analyzer
            </span>
          </div>
        </div>

        <button
          className="new-analysis"
          onClick={reset}
        >
          + New analysis
        </button>
      </header>

      <main className="results-container">
        <div className="results-intro">
          <div>
            <div className="section-label">
              02 — ANALYSIS COMPLETE
            </div>

            <h1>{result.fileName}</h1>

            <p>
              Extracted using{" "}
              <strong>
                {result.extractionMethod === "ocr"
                  ? "OCR"
                  : "PDF text extraction"}
              </strong>
            </p>
          </div>

          <div className="analysis-meta">
            <span>
              {result.pageCount
                ? `${result.pageCount} pages`
                : result.fileType}
            </span>

            <span>
              {(result.fileSize / 1024 / 1024).toFixed(
                2
              )}{" "}
              MB
            </span>
          </div>
        </div>

        <section className="score-overview">
          <div className="main-score">
            <div className="score-label">
              OVERALL ENGAGEMENT
            </div>

            <div className="score-number">
              {analysis.score}
              <small>/100</small>
            </div>

            <div className="score-status">
              <span />
              {analysis.rating}
            </div>

            <div className="score-description">
              Your content shows{" "}
              {analysis.score >= 70
                ? "strong"
                : "developing"}{" "}
              engagement potential based on the
              analyzed signals.
            </div>
          </div>

          <MetricCard
            label="WORDS"
            value={analysis.metrics.wordCount}
            description="Extracted words"
          />

          <MetricCard
            label="SENTENCES"
            value={analysis.metrics.sentenceCount}
            description="Detected sentences"
          />

          <MetricCard
            label="HASHTAGS"
            value={analysis.metrics.hashtagCount}
            description="Detected hashtags"
          />
        </section>

        <section className="signals-panel">
          <div className="panel-top">
            <div>
              <div className="section-label">
                CONTENT PERFORMANCE
              </div>

              <h2>
                What your content is telling us
              </h2>

              <p>
                Six signals combine to create your
                overall engagement score.
              </p>
            </div>

            <div className="mini-score">
              <strong>{analysis.score}</strong>
              <span>/100</span>
            </div>
          </div>

          <div className="signals-grid">
            <Signal
              label="Hook"
              score={signals.hook}
              description="Opening strength"
            />

            <Signal
              label="CTA"
              score={signals.cta}
              description="Action potential"
            />

            <Signal
              label="Readability"
              score={signals.readability}
              description="Ease of reading"
            />

            <Signal
              label="Structure"
              score={signals.structure}
              description="Content organization"
            />

            <Signal
              label="Discoverability"
              score={signals.discoverability}
              description="Search & social signals"
            />

            <Signal
              label="Content depth"
              score={signals.depth}
              description="Supporting substance"
            />
          </div>
        </section>

        <div className="insights-grid">
          <InsightPanel
            type="positive"
            title="What's working"
            subtitle="Strong signals detected"
            items={analysis.strengths}
          />

          <InsightPanel
            type="improve"
            title="Improve engagement"
            subtitle="Practical opportunities"
            items={analysis.suggestions}
          />
        </div>

        <section className="extracted-panel">
          <div className="extracted-header">
            <div>
              <div className="section-label">
                SOURCE CONTENT
              </div>

              <h2>Extracted content</h2>
            </div>

            <span>
              {result.pageCount
                ? `${result.pageCount} pages`
                : "Text"}
            </span>
          </div>

          <div className="text-preview">
            {result.extractedText}
          </div>
        </section>
      </main>
    </div>
  );
}

function MetricCard({
  label,
  value,
  description,
}) {
  return (
    <div className="metric-card">
      <span className="metric-label">
        {label}
      </span>

      <strong>{value}</strong>

      <small>{description}</small>
    </div>
  );
}

function Signal({
  label,
  score,
  description,
}) {
  const safeScore =
    typeof score === "number" ? score : 0;

  let status = "Needs work";

  if (safeScore >= 85) {
    status = "Excellent";
  } else if (safeScore >= 70) {
    status = "Strong";
  } else if (safeScore >= 55) {
    status = "Fair";
  }

  return (
    <div className="signal">
      <div className="signal-header">
        <div>
          <strong>{label}</strong>

          <span>{description}</span>
        </div>

        <div className="signal-score">
          {safeScore}
          <small>%</small>
        </div>
      </div>

      <div className="progress">
        <div
          style={{
            width: `${safeScore}%`,
          }}
        />
      </div>

      <div className="signal-status">
        {status}
      </div>
    </div>
  );
}

function InsightPanel({
  type,
  title,
  subtitle,
  items,
}) {
  return (
    <section className={`insight-panel ${type}`}>
      <div className="insight-heading">
        <div
          className={`insight-icon ${type}`}
        >
          {type === "positive" ? "✓" : "↗"}
        </div>

        <div>
          <h2>{title}</h2>
          <span>{subtitle}</span>
        </div>
      </div>

      <div className="insight-list">
        {items?.map((item, index) => (
          <div
            className="insight-item"
            key={index}
          >
            <span className="item-number">
              {String(index + 1).padStart(2, "0")}
            </span>

            <p>{item}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default App;