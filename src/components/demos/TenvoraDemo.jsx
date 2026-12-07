import { useState } from "react";

const TEXT = {
  en: {
    greeting: "Good morning, Nguyễn Văn An",
    sub: "Sample retail ledger · Bilingual English / Vietnamese",
    newSale: "+ New sale",
    received: "Money received",
    profit: "Net profit",
    oweYou: "Customers owe you",
    youOwe: "You owe suppliers",
    collect: "Collect",
    unpaid: "unpaid accounts",
    settled: "All sample debts settled",
    aiBtn: "Summarize today ↗",
    aiNote: (rec, debt) =>
      `AI Brief: ${fmtVnd(rec)} collected today. ${debt > 0 ? `${fmtVnd(debt)} still outstanding across unpaid customer tabs.` : "All customer balances are reconciled."}`,
  },
  vi: {
    greeting: "Chào buổi sáng, Nguyễn Văn An",
    sub: "Sổ kế toán mẫu · Hỗ trợ song ngữ Anh / Việt",
    newSale: "+ Ghi đơn mới",
    received: "Tiền đã thu",
    profit: "Lợi nhuận ròng",
    oweYou: "Khách đang nợ",
    youOwe: "Nợ nhà cung cấp",
    collect: "Thu nợ",
    unpaid: "công nợ chưa thu",
    settled: "Đã thu hết công nợ mẫu",
    aiBtn: "Tóm tắt hôm nay ↗",
    aiNote: (rec, debt) =>
      `Tóm tắt AI: Đã thu ${fmtVnd(rec)} hôm nay. ${debt > 0 ? `Còn ${fmtVnd(debt)} công nợ khách cần theo dõi.` : "Toàn bộ công nợ khách đã đối soát xong."}`,
  },
};

function fmtVnd(val) {
  return `₫${val.toLocaleString("en-US")}`;
}

export default function TenvoraDemo() {
  const [lang, setLang] = useState("en");
  const [page, setPage] = useState("home");
  const [showBrief, setShowBrief] = useState(false);
  const [sales, setSales] = useState([
    { id: 1, customer: "Minh Coffee", item: "Arabica 5kg", amount: 1_355_000, paid: false },
    { id: 2, customer: "Lan Bakery", item: "Packaging ×200", amount: 1_355_000, paid: false },
  ]);
  const [supplierDebt] = useState(3_900_000);

  const t = TEXT[lang];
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
        customer: lang === "en" ? `Retail Order #${nextId}` : `Đơn lẻ #${nextId}`,
        item: lang === "en" ? "Counter Sale" : "Bán tại quầy",
        amount: 650_000,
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
    <div className="tv-app" aria-label="Tenvora bilingual business ledger prototype">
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
              {t.newSale}
            </button>
            <button
              type="button"
              className={`tv-lang-btn ${lang === "en" ? "is-active" : ""}`}
              onClick={() => setLang("en")}
            >
              EN
            </button>
            <button
              type="button"
              className={`tv-lang-btn ${lang === "vi" ? "is-active" : ""}`}
              onClick={() => setLang("vi")}
            >
              VI
            </button>
          </div>
        </header>

        {page === "home" ? (
          <>
            <div className="tv-brief-bar">
              <div>
                <h3 className="tv-greeting">{t.greeting}</h3>
                <p className="tv-sub">{t.sub}</p>
              </div>
              <button
                type="button"
                className="tv-lang-btn"
                onClick={() => setShowBrief((v) => !v)}
              >
                {t.aiBtn}
              </button>
            </div>

            {showBrief && (
              <div className="tv-ai-note">{t.aiNote(received, debt)}</div>
            )}

            <div className="tv-cards">
              <div className="tv-card is-sage">
                <span className="tv-card-lbl">{t.received}</span>
                <strong className="tv-card-val mono-nums">
                  {fmtVnd(received)}
                </strong>
              </div>
              <div className="tv-card is-mist">
                <span className="tv-card-lbl">{t.profit}</span>
                <strong className="tv-card-val mono-nums">
                  {fmtVnd(received)}
                </strong>
              </div>
              <div className="tv-card is-amber">
                <span className="tv-card-lbl">{t.oweYou}</span>
                <strong className="tv-card-val mono-nums">{fmtVnd(debt)}</strong>
                <div className="tv-card-foot">
                  <span>
                    {unpaidCount > 0
                      ? `${unpaidCount} ${t.unpaid}`
                      : t.settled}
                  </span>
                  {debt > 0 && (
                    <button
                      type="button"
                      className="tv-mini-btn"
                      onClick={handleCollectFirst}
                    >
                      {t.collect}
                    </button>
                  )}
                </div>
              </div>
              <div className="tv-card is-rose">
                <span className="tv-card-lbl">{t.youOwe}</span>
                <strong className="tv-card-val mono-nums">
                  {fmtVnd(supplierDebt)}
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
                  <strong className="mono-nums">{fmtVnd(s.amount)}</strong>
                  {s.paid ? (
                    <span className="tv-paid-pill">Paid</span>
                  ) : (
                    <button
                      type="button"
                      className="tv-mini-btn"
                      onClick={() => handleCollectById(s.id)}
                    >
                      {t.collect}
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
