'use client';
import { useEffect, useState } from 'react';
import { initPostHog, trackEvent } from './posthog';

const flowSteps = [
  {
    num: '01',
    title: 'Chat AI kayak biasa',
    tag: 'STEP 01',
    desc: 'Bilang aja maumu di Claude atau ChatGPT. Nggak perlu isi form panjang.',
  },
  {
    num: '02',
    title: 'MCP kirim orang ke lokasi',
    tag: 'STEP 02',
    desc: 'AI panggil tool MCP, tiket langsung masuk ke orang lapangan terverifikasi di kotamu.',
  },
  {
    num: '03',
    title: 'Terima beres + bukti foto',
    tag: 'STEP 03',
    desc: 'Progres & foto resi masuk real-time. Berkas atau barang langsung diantar ke tanganmu.',
  },
];

const cases = [
  {
    num: '01',
    cat: 'SIM',
    title: 'SIM Jadi Tanpa Drama Antri',
    desc: 'Pendampingan Satpas/SIM Keliling, cek berkas, tes kesehatan, sampai SIM di tangan.',
    tool: 'dirtyhard.sim_assist',
    sla: '1 hari',
  },
  {
    num: '02',
    cat: 'BISNIS',
    title: 'Dirikan PT/CV Sambil Rebahan',
    desc: 'Akta notaris, SK Kemenkumham, NPWP, sampai NIB beres tanpa bolak-balik kantor.',
    tool: 'dirtyhard.pt_incorporation',
    sla: '3–7 hari',
  },
  {
    num: '03',
    cat: 'IMIGRASI',
    title: 'Urus Paspor Anti-Pusing',
    desc: 'Bereskan berkas fisik, jadwal M-Paspor, pendampingan imigrasi, sampai ambil paspor jadi.',
    tool: 'dirtyhard.imigrasi_assist',
    sla: '3–5 hari',
  },
  {
    num: '04',
    cat: 'ANTI KETIPU',
    title: 'Cek Mobil Bekas, Rumah & Supplier',
    desc: 'Sebelum transfer jutaan, kirim orang kami cek fisik ke lokasi + kirim video & foto live.',
    tool: 'dirtyhard.field_inspect',
    sla: 'Same day',
  },
  {
    num: '05',
    cat: 'JASA ANTRI',
    title: 'Antri Subuh? Biar Kita Aja',
    desc: 'Antri RS/klinik jam 5 pagi, war tiket konser offline, sampai kuliner viral berjam-jam.',
    tool: 'dirtyhard.queue_standin',
    sla: '2–6 jam',
  },
  {
    num: '06',
    cat: 'GROSIR',
    title: 'Nego & Belanja ke Glodok / Tanah Abang',
    desc: 'Cari barang langka, tawar harga langsung di pasar grosir, cek kualitas, langsung kirim.',
    tool: 'dirtyhard.wholesale_run',
    sla: 'Same day',
  },
  {
    num: '07',
    cat: 'FOLLOW-UP',
    title: 'Samperin Vendor & Tukang yang Ngilang',
    desc: 'Bengkel, percetakan, atau tukang susah di-WA? Orang kami datengin langsung + kirim bukti foto.',
    tool: 'dirtyhard.vendor_check',
    sla: '2–4 jam',
  },
];

const prompts = [
  {
    label: 'URUS PASPOR',
    text: 'Bantu siapin berkas & temani urus paspor baru di Imigrasi Jaksel minggu depan. Cek syarat asli yang wajib dibawa.',
  },
  {
    label: 'CEK MOBIL BEKAS',
    text: 'Kirim orang cek fisik mobil bekas di Kemayoran jam 14.00 hari ini. Cek bodi, mesin, STNK/BPKB, lalu kirim foto.',
  },
  {
    label: 'PASAR GROSIR GLODOK',
    text: 'Cari adaptor industri ini di Glodok, bandingin 3 toko, nego harga grosir, langsung kirim instan ke Sudirman.',
  },
];

function WaitlistForm({ id, location, variant }) {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  async function register(e) {
    e.preventDefault();
    trackEvent('waitlist_register_clicked', { location });
    setStatus('loading');
    setMessage('');
    const form = e.currentTarget;
    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: new FormData(form).get('email') }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Ada kendala. Coba lagi, ya.');
      setStatus('success');
      setMessage('Kamu sudah masuk daftar tunggu. Kami kabari begitu slot kota kamu dibuka!');
      form.reset();
    } catch (error) {
      setStatus('error');
      setMessage(error.message);
    }
  }

  return (
    <div className={variant === 'hero' ? 'hero-waitlist' : 'bottom-waitlist'}>
      <form onSubmit={register}>
        {variant === 'bottom' && <label htmlFor={id}>Alamat email</label>}
        <div className="input-row">
          <input id={id} name="email" type="email" placeholder="you@example.com" required maxLength="254" />
          <button disabled={status === 'loading'}>
            {status === 'loading' ? 'Mengirim...' : 'Ambil slot waitlist'} <span>↗</span>
          </button>
        </div>
      </form>
      <p className="form-message" aria-live="polite">
        {message || (variant === 'bottom' ? 'Hanya update penting soal Dirty Hard MCP. Tanpa spam.' : '')}
      </p>
    </div>
  );
}

export default function Home() {
  const [copiedPrompt, setCopiedPrompt] = useState(null);

  useEffect(() => {
    initPostHog();
    trackEvent('website_opened', { path: window.location.pathname });
  }, []);

  async function copyPrompt(index) {
    try {
      await navigator.clipboard.writeText(prompts[index].text);
      setCopiedPrompt(index);
      window.setTimeout(() => setCopiedPrompt((c) => (c === index ? null : c)), 2000);
    } catch {
      setCopiedPrompt(null);
    }
  }

  return (
    <main id="top">
      <header className="nav wrap">
        <a className="brand" href="#top" aria-label="Dirty Hard MCP home">
          <span className="brand-mark">DH</span>
          <span className="brand-text">
            dirtyhard<span className="brand-accent">.mcp</span>
          </span>
        </a>
        <nav className="nav-links" aria-label="Navigasi utama">
          <a href="#flow">Cara Kerja</a>
          <a href="#kasus">Bisa Nyuruh Apa?</a>
          <a href="#prompts">Contoh Chat</a>
        </nav>
        <a className="nav-cta" href="#waitlist">
          Ambil Slot Waitlist
        </a>
      </header>

      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="dot" /> CARA CURANG BERESIN URUSAN RIBET DI INDONESIA
          </div>
          <h1>
            Kamu nyuruh AI.
            <br />
            <em>Orang kami yang capek.</em>
          </h1>
          <p className="hero-desc">
            Males antri subuh buat SIM &amp; paspor? Pusing dirikan PT atau takut ketipu beli mobil bekas? Tinggal chat
            Claude/ChatGPT — MCP kami langsung kirim orang beneran ke lapangan.
          </p>
          <WaitlistForm id="email-hero" location="hero" variant="hero" />
          <div className="hero-meta">
            <a className="text-link" href="#flow">
              Lihat alur MCP <span>↓</span>
            </a>
            <span className="compat">
              <b>✳</b> ChatGPT · Claude · Cursor
            </span>
          </div>
        </div>

        <div className="hero-art">
          <div className="dispatch-card">
            <div className="dispatch-head">
              <span className="status-pill">
                <i /> DISPATCH LIVE
              </span>
              <span className="mono ticket-id">TICKET #DH-0419</span>
            </div>

            <div className="dispatch-block">
              <span className="block-label mono">1. USER PROMPT</span>
              <p className="bubble">
                &ldquo;Tolong urus paspor / antri Samsat Jaksel besok pagi.&rdquo;
              </p>
            </div>

            <div className="dispatch-block">
              <span className="block-label mono">2. MCP TOOL CALL</span>
              <pre className="code-box">
{`dirtyhard.dispatch_human({
  task: "samsat_jaksel",
  city: "Jakarta Selatan"
})`}
              </pre>
            </div>

            <div className="dispatch-block human-block">
              <span className="block-label mono">3. HUMAN DISPATCH STATUS</span>
              <div className="human-row">
                <span className="avatar">BS</span>
                <div>
                  <strong>Budi S. (Orang Lapangan Jaksel)</strong>
                  <p>Udah di loket · Foto resi terkirim</p>
                </div>
              </div>
              <div className="progress-track">
                <span style={{ width: '72%' }} />
              </div>
              <div className="progress-meta mono">
                <span>DISPATCHED -&gt; IN PROGRESS</span>
                <span>72%</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          GAK USAH ANTRI SUBUH <span>✳</span> LU YANG NYURUH AI, KITA YANG TEMPUH <span>✳</span> BUAT SIM &amp; PASPOR{' '}
          <span>✳</span> DIRIKAN PT <span>✳</span> CEK MOBIL BEKAS <span>✳</span> NEGO GLODOK <span>✳</span> TERIMA
          BERES <span>✳</span>
        </div>
      </div>

      <section className="section wrap" id="flow">
        <div className="section-head">
          <div>
            <div className="eyebrow">
              <span className="dot" /> KENAPA HARUS ORANG ASLI?
            </div>
            <h2>3 langkah. Tanpa ribet, tanpa drama.</h2>
          </div>
          <p className="section-sub">
            Urusan di Indonesia nggak punya API — harus antri fisik, tanda tangan basah, dan nego langsung. Makanya AI
            kamu kami sambungkan ke orang beneran.
          </p>
        </div>

        <div className="flow-grid">
          {flowSteps.map((step) => (
            <article className="flow-card" key={step.num}>
              <div className="flow-top mono">
                <span className="flow-num">{step.num}</span>
                <span className="flow-tag">{step.tag}</span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section wrap" id="kasus">
        <div className="section-head">
          <div>
            <div className="eyebrow">
              <span className="dot" /> APA AJA BISA DISURUH (ASAL HALAL)
            </div>
            <h2>7 urusan paling bikin males yang bisa kamu lempar ke AI</h2>
          </div>
          <p className="section-sub">
            Dari birokrasi sampai urusan lapangan yang bikin capek. Pilih tugas, biar orang kami yang turun.
          </p>
        </div>

        <div className="cases-grid">
          {cases.map((item) => (
            <article className="case-card" key={item.num}>
              <div className="case-top mono">
                <span className="case-num">{item.num}</span>
                <span className="case-cat">{item.cat}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
              <div className="case-foot mono">
                <code>{item.tool}</code>
                <span>{item.sla}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section wrap" id="prompts">
        <div className="section-head">
          <div>
            <div className="eyebrow">
              <span className="dot" /> CONTOH PROMPT
            </div>
            <h2>Tinggal copy, kirim ke AI kamu</h2>
          </div>
          <p className="section-sub">
            Begitu terhubung dengan Dirty Hard MCP, kamu tidak perlu cari calo atau antri subuh. Cukup jelaskan
            kebutuhanmu lewat chat.
          </p>
        </div>

        <div className="prompt-grid">
          {prompts.map((p, index) => (
            <article className="prompt-card" key={p.label}>
              <div className="prompt-head mono">
                <span>{p.label}</span>
                <button type="button" onClick={() => copyPrompt(index)}>
                  {copiedPrompt === index ? 'Copied ✓' : 'Copy prompt'}
                </button>
              </div>
              <p>&ldquo;{p.text}&rdquo;</p>
            </article>
          ))}
        </div>
      </section>

      <section className="cta-band wrap" id="waitlist">
        <div className="cta-inner">
          <div>
            <div className="eyebrow eyebrow-light">
              <span className="dot" /> SLOT KOTA TERBATAS · JABODETABEK &amp; BALI
            </div>
            <h2>Hidup terlalu singkat buat antri &amp; ribet sendiri.</h2>
            <p>
              Masuk waitlist sekarang sebelum slot kota kamu penuh. Begitu buka, AI kamu langsung punya tangan dan kaki
              di Indonesia.
            </p>
          </div>
          <WaitlistForm id="email-bottom" location="bottom" variant="bottom" />
        </div>
      </section>

      <footer className="footer wrap">
        <div className="footer-left">
          <span className="brand-text">
            dirtyhard<span className="brand-accent">.mcp</span>
          </span>
          <span className="mono footer-note">Human-in-the-loop MCP untuk Indonesia.</span>
        </div>
        <div className="footer-right mono">
          <a href="#flow">Alur MCP</a>
          <a href="#kasus">Kasus</a>
          <a href="#prompts">Prompt</a>
        </div>
      </footer>
    </main>
  );
}
