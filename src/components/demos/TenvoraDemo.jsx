import { useState } from "react";

function fmtUsd(val) {
  return `$${val.toLocaleString("en-US")}`;
}

export default function TenvoraDemo() {
  const [page, setPage] = useState("home");
  const [showBrief, setShowBrief] = useState(false);
  const [sales, setSales] = useState([
    { id: 1, customer: "Minh Coffee", item: "Arabica 5kg", amount: 120, paid: false },
    { id: 2, customer: "Lan Bakery", item: "Packaging ×200", amount: 85, paid: false },
  ]);
  const [supplierDebt] = useState(310);

  const received = sales
    .filter((s) => s.paid)
    .reduce((sum, s) => sum + s.amount, 0);
  const debt = sales
    .filter((s) => !s.paid)
    .reduce((sum, s) => sum + s.amount, 0);
  const unpaidCount = sales.filter((s) => !s.paid).length;

  const handleNewSale = () => {
    const nextId = sales.length + 1;
    setSales((prev) => [
      {
        id: nextId,
        customer: `Retail Order #${nextId}`,
        item: "Counter Sale",
        amount: 45,
        paid: true,
      },
      ...prev,
    ]);
  };

  const handleCollectFirst = () => {
    const firstUnpaid = sales.find((s) => !s.paid);
    if (!firstUnpaid) return;
    setSales((prev) =>
      prev.map((s) => (s.id === firstUnpaid.id ? { ...s, paid: true } : s)),
    );
  };

  const handleCollectById = (id) => {
    setSales((prev) =>
      prev.map((s) => (s.id === id ? { ...s, paid: true } : s)),
    );
  };

  return (
    <div className="tv-app" aria-label="Tenvora business ledger prototype">
      <aside className="tv-sidebar">
        <div className="tv-brand">
          <img
            src="/styles/projects/tenvora/icon.svg"
            alt=""
            width={18}
            height={18}
            className="project-logo-img"
          />
          <strong>Tenvora</strong>
        </div>
        <button
          type="button"
          className={`tv-nav-item ${page === "home" ? "is-active" : ""}`}
          onClick={() => setPage("home")}
        >
          Home
        </button>
        <button
          type="button"
          className={`tv-nav-item ${page === "sales" ? "is-active" : ""}`}
          onClick={() => setPage("sales")}
        >
          Sales ({sales.length})
        </button>
      </aside>

      <div className="tv-main">
        <header className="tv-topbar">
          <div className="tv-mobile-tabs">
            <button
              type="button"
              className={`tv-lang-btn ${page === "home" ? "is-active" : ""}`}
              onClick={() => setPage("home")}
            >
              Home
            </button>
            <button
              type="button"
              className={`tv-lang-btn ${page === "sales" ? "is-active" : ""}`}
              onClick={() => setPage("sales")}
            >
              Sales
            </button>
          </div>

          <div className="tv-top-actions">
            <button
              type="button"
              className="tv-primary-btn"
              onClick={handleNewSale}
            >
              + New sale
            </button>
          </div>
        </header>

        {page === "home" ? (
          <>
            <div className="tv-brief-bar">
              <div>
                <h3 className="tv-greeting">Retail &amp; Shop Ledger</h3>
                <p className="tv-sub">
                  Double-entry sample workspace · PostgreSQL row-locked balances
                </p>
              </div>
              <button
                type="button"
                className="tv-lang-btn"
                onClick={() => setShowBrief((v) => !v)}
              >
                Summarize today ↗
              </button>
            </div>

            {showBrief && (
              <div className="tv-ai-note">
                AI Brief: {fmtUsd(received)} collected today.{" "}
                {debt > 0
                  ? `${fmtUsd(debt)} still outstanding across unpaid customer accounts.`
                  : "All customer balances are reconciled."}
              </div>
            )}

            <div className="tv-cards">
              <div className="tv-card is-sage">
                <span className="tv-card-lbl">Money received</span>
                <strong className="tv-card-val mono-nums">
                  {fmtUsd(received)}
                </strong>
              </div>
              <div className="tv-card is-mist">
                <span className="tv-card-lbl">Net profit</span>
                <strong className="tv-card-val mono-nums">
                  {fmtUsd(received)}
                </strong>
              </div>
              <div className="tv-card is-amber">
                <span className="tv-card-lbl">Customers owe you</span>
                <strong className="tv-card-val mono-nums">{fmtUsd(debt)}</strong>
                <div className="tv-card-foot">
                  <span>
                    {unpaidCount > 0
                      ? `${unpaidCount} unpaid accounts`
                      : "All sample debts settled"}
                  </span>
                  {debt > 0 && (
                    <button
                      type="button"
                      className="tv-mini-btn"
                      onClick={handleCollectFirst}
                    >
                      Collect
                    </button>
                  )}
                </div>
              </div>
              <div className="tv-card is-rose">
                <span className="tv-card-lbl">You owe suppliers</span>
                <strong className="tv-card-val mono-nums">
                  {fmtUsd(supplierDebt)}
                </strong>
              </div>
            </div>
          </>
        ) : (
          <div className="tv-sales-list">
            {sales.map((s) => (
              <div key={s.id} className="tv-sale-row">
                <div>
                  <strong>{s.customer}</strong>
                  <span className="tv-sale-item"> · {s.item}</span>
                </div>
                <div className="tv-sale-right">
                  <strong className="mono-nums">{fmtUsd(s.amount)}</strong>
                  {s.paid ? (
                    <span className="tv-paid-pill">Paid</span>
                  ) : (
                    <button
                      type="button"
                      className="tv-mini-btn"
                      onClick={() => handleCollectById(s.id)}
                    >
                      Collect
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
