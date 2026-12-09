import WordExplorer from "./WordExplorer";
import ThemeToggle from "./ThemeToggle";
import adjectives from "@/data/adjectives.json";
import adverbs from "@/data/adverbs.json";
import conjunctions from "@/data/conjunctions.json";
import nouns from "@/data/nouns.json";
import particles from "@/data/particles.json";
import postpositions from "@/data/postpositions.json";
import pronouns from "@/data/pronouns.json";
import verbs from "@/data/verbs.json";

export type Category = {
  id: string;
  label: string;
  labelMy: string;
  words: string[];
};

const categories: Category[] = [
  { id: "nouns", label: "Nouns", labelMy: "နာမ်များ", words: nouns },
  { id: "pronouns", label: "Pronouns", labelMy: "နာမ်စားများ", words: pronouns },
  { id: "verbs", label: "Verbs", labelMy: "ကြိယာများ", words: verbs },
  { id: "adjectives", label: "Adjectives", labelMy: "နာမဝိသေသနများ", words: adjectives },
  { id: "adverbs", label: "Adverbs", labelMy: "ကြိယာဝိသေသနများ", words: adverbs },
  { id: "particles", label: "Particles", labelMy: "ပစ္စည်းများ", words: particles },
  { id: "postpositions", label: "Postpositions", labelMy: "ဝိဘတ်များ", words: postpositions },
  { id: "conjunctions", label: "Conjunctions", labelMy: "သမ္ဗန္ဓများ", words: conjunctions },
];

export default function Home() {
  const total = categories.reduce((sum, c) => sum + c.words.length, 0);

  return (
    <main className="container">
      <div className="top-bar">
        <p className="badge">Open Myanmar Language Data</p>
        <ThemeToggle />
      </div>

      <header className="hero">
        <h1>
          Myanmar<span>Word</span>
        </h1>
        <p>
          မြန်မာစကားလုံးများကို ဝါစင်္ဂအလိုက် ရှာဖွေကြည့်ရှုနိုင်ပါသည်။
          Browse and search Myanmar words by part of speech.
        </p>
      </header>

      <section className="stats" aria-label="Summary">
        <div className="stat-card">
          <span className="stat-value">{total.toLocaleString()}</span>
          <span className="stat-label">စုစုပေါင်း စကားလုံး</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{categories.length}</span>
          <span className="stat-label">ဝါစင်္ဂ အမျိုးအစား</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{nouns.length.toLocaleString()}</span>
          <span className="stat-label">နာမ်များ</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{verbs.length.toLocaleString()}</span>
          <span className="stat-label">ကြိယာများ</span>
        </div>
      </section>

      <WordExplorer categories={categories} total={total} />

      <footer className="footer">
        <p>Research and development by AungPyaeSoneUCS.</p>
        <p style={{ marginTop: 6, fontSize: 13 }}>
          &copy; {new Date().getFullYear()} AungPyaeSoneUCS. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
