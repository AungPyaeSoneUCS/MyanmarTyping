"use client";

import { useMemo, useState } from "react";
import type { Category } from "./page";

const PAGE_SIZE = 120;

type Props = {
  categories: Category[];
  total: number;
};

export default function WordExplorer({ categories, total }: Props) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const activeCategory = categories.find((c) => c.id === active) || null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const source: { word: string; category: string }[] = [];

    const list = active === "all" ? categories : categories.filter((c) => c.id === active);
    for (const cat of list) {
      for (const word of cat.words) {
        if (!q || word.toLowerCase().includes(q)) {
          source.push({ word, category: cat.labelMy });
        }
      }
    }
    return source;
  }, [categories, active, query]);

  const shown = filtered.slice(0, visible);
  const hasMore = visible < filtered.length;

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setVisible(PAGE_SIZE);
  };

  const handleCategoryChange = (id: string) => {
    setActive(id);
    setVisible(PAGE_SIZE);
  };

  return (
    <section>
      <div className="toolbar">
        <div className="search-wrap">
          <span className="search-icon" aria-hidden="true">
            &#128269;
          </span>
          <input
            className="search-input"
            type="search"
            placeholder="စကားလုံး ရှာဖွေရန်... (Search words)"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            aria-label="Search Myanmar words"
          />
        </div>

        <div className="tabs" role="tablist" aria-label="Word categories">
          <button
            role="tab"
            aria-selected={active === "all"}
            className={`tab ${active === "all" ? "active" : ""}`}
            onClick={() => handleCategoryChange("all")}
          >
            အားလုံး
            <span className="count">{total.toLocaleString()}</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              role="tab"
              aria-selected={active === cat.id}
              className={`tab ${active === cat.id ? "active" : ""}`}
              onClick={() => handleCategoryChange(cat.id)}
            >
              {cat.labelMy}
              <span className="count">{cat.words.length.toLocaleString()}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="results-header">
        <h2 className="results-title">
          {activeCategory ? activeCategory.labelMy : "စကားလုံးများ"}
          {query.trim() ? ` — "${query.trim()}"` : ""}
        </h2>
        <p className="results-meta">
          {filtered.length.toLocaleString()} ခု တွေ့ရှိသည်
          {filtered.length !== total ? ` (စုစုပေါင်း ${total.toLocaleString()})` : ""}
        </p>
      </div>

      {shown.length === 0 ? (
        <div className="empty">
          <p>စကားလုံး မတွေ့ပါ။</p>
          <p style={{ marginTop: 6, fontSize: 14 }}>No words found. Try a different search.</p>
        </div>
      ) : (
        <div className="word-grid">
          {shown.map((item, index) => (
            <div key={`${item.word}-${index}`} className="word-card" title={item.category}>
              {item.word}
            </div>
          ))}
        </div>
      )}

      {hasMore && (
        <button className="load-more" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
          နောက်ထပ် ကြည့်ရန် ({(filtered.length - visible).toLocaleString()} ခု ကျန်)
        </button>
      )}
    </section>
  );
}
