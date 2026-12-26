'use client';
import { useEffect, useState } from 'react';
import { initPostHog, trackEvent } from './posthog';

const flowSteps = [
  {
    num: '01',
    title: 'Chat AI Assistant',
    tag: 'USER -> AI',
    desc: 'Kamu cukup minta urusan lapangan lewat Claude, ChatGPT, atau Cursor. Tanpa isi form panjang.',
  },
  {
    num: '02',
    title: 'Panggil MCP Tool',
    tag: 'MCP PAYLOAD',
    desc: 'AI mengirim structured task (dispatch_human_task) berisi jenis urusan, kota, dan daftar berkas.',
  },
  {
    num: '03',
    title: 'Kirim ke Orang Lapangan',
    tag: 'DISPATCH',
    desc: 'Sistem melempar tiket ke runner atau agen lapangan terverifikasi yang paham medan di kota terkait.',
  },
  {
    num: '04',
    title: 'Eksekusi Fisik & Bukti Live',
    tag: 'ON THE GROUND',
    desc: 'Orang beneran jemput berkas, antri loket, gesek nomor rangka, dan kirim foto resi real-time ke MCP.',
  },
  {
    num: '05',
    title: 'Berkas Kembali & Laporan',
    tag: 'COMPLETED',
    desc: 'Dokumen fisik diantar balik ke alamatmu. AI menerima status completed beserta rincian biaya resmi.',
  },
];

const cases = [
  {
    num: '01',
    cat: 'BIROKRASI & SIM',
    title: 'Buat & Perpanjang SIM (A / C)',
    desc: 'Pendampingan Satpas atau SIM Keliling, cek kelengkapan berkas, tes kesehatan & psikologi, sampai kartu SIM jadi di tangan.',
    tool: 'dirtyhard.sim_assist',
    sla: '1 hari kerja',
  },
  {
    num: '02',
    cat: 'LEGALITAS USAHA',
    title: 'Pendirian PT / CV & NIB',
    desc: 'Urus akta notaris, SK Kemenkumham, NPWP badan, hingga OSS RBA / NIB tanpa perlu bolak-balik ke kantor notaris.',
    tool: 'dirtyhard.pt_incorporation',
    sla: '3–7 hari kerja',
  },
  {
    num: '03',
    cat: 'IMIGRASI',
    title: 'Urus Paspor & Antri Imigrasi',
    desc: 'Bantu persiapan berkas fisik, jadwal M-Paspor, pendampingan di kantor imigrasi, dan pengambilan paspor yang sudah jadi.',
    tool: 'dirtyhard.imigrasi_assist',
    sla: '3–5 hari kerja',
  },
  {
    num: '04',
    cat: 'INSPEKSI FISIK',
    title: 'Inspeksi Mobil Bekas, Rumah & Supplier',
    desc: 'Cek fisik mobil bekas sebelum transfer, survei rumah/kosan sebelum sewa, atau pastikan toko/gudang supplier beneran ada dengan laporan foto & video live.',
    tool: 'dirtyhard.field_inspect',
    sla: 'Same day',
  },
  {
    num: '05',
    cat: 'JASA ANTRI',
    title: 'Antri Fisik (RS, Konser & Kuliner Viral)',
    desc: 'Ambil nomor antrian subuh di rumah sakit/klinik ramai, antri tiket konser offline, atau antri barang & kuliner viral berjam-jam.',
    tool: 'dirtyhard.queue_standin',
    sla: '2–6 jam',
  },
  {
    num: '06',
    cat: 'PASAR GROSIR',
    title: 'Nego & Belanja Pasar Grosir (Tanah Abang / Glodok)',
    desc: 'Cari barang spesifik yang tidak ada di marketplace, tawar harga langsung di lokasi, cek kualitas fisik, lalu kirim ke alamatmu.',
    tool: 'dirtyhard.wholesale_run',
    sla: 'Same day',
  },
  {
    num: '07',
    cat: 'FOLLOW-UP LAPANGAN',
    title: 'Cek Progres Vendor, Bengkel & Proyek',
    desc: 'Datangi langsung bengkel, percetakan, atau tukang proyek yang susah dihubungi lewat WhatsApp untuk pastikan kerjaan jalan + kirim bukti foto.',
    tool: 'dirtyhard.vendor_check',
    sla: '2–4 jam',
  },
];

const prompts = [
  {
    label: 'URUS PASPOR',
    text: 'Tolong bantu persiapan berkas & pendampingan buat paspor baru di Imigrasi Jakarta Selatan minggu depan. Cek syarat asli yang wajib dibawa.',
  },
  {
    label: 'INSPEKSI MOBIL BEKAS',
    text: 'Kirim orang lapangan buat inspeksi fisik mobil bekas di showroom Kemayoran hari ini jam 14.00. Cek bodi, mesin, dokumen STNK/BPKB, lalu kirim laporan foto.',
  },
  {
    label: 'PASAR GROSIR GLODOK',
    text: 'Cari kabel dan adaptor industri spek ini di Glodok, bandingkan harga dari 3 toko, nego diskon grosir, lalu kirim pakai kurir instan ke kantor di Sudirman.',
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
            {status === 'loading' ? 'Mengirim...' : 'Join waitlist'} <span>↗</span>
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
          <a href="#flow">Alur MCP</a>
          <a href="#kasus">7 Contoh Kasus</a>
          <a href="#prompts">Contoh Prompt</a>
        </nav>
        <a className="nav-cta" href="#waitlist">
          Join waitlist
        </a>
      </header>

      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="dot" /> DIRTY HARD MCP · HUMAN-IN-THE-LOOP INDONESIA
          </div>
          <h1>
            AI yang mikir.
            <br />
            <em>Orang lapangan yang turun.</em>
          </h1>
          <p className="hero-desc">
            MCP server khusus pekerjaan &ldquo;kasar&rdquo; &amp; lapangan di Indonesia yang tidak punya API — dari
            buat SIM, dirikan PT, urus paspor, sampai inspeksi lokasi, antri subuh, dan nego di pasar grosir. AI kamu
            tinggal panggil tool MCP, kami kirim orang beneran ke lokasi.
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
                &ldquo;Tolong urus perpanjang STNK 5 tahunan + ganti plat di Samsat Jaksel.&rdquo;
              </p>
            </div>

            <div className="dispatch-block">
              <span className="block-label mono">2. MCP TOOL CALL</span>
              <pre className="code-box">
{`dirtyhard.dispatch_human({
  task: "samsat_5th",
  city: "Jakarta Selatan"
})`}
              </pre>
            </div>

            <div className="dispatch-block human-block">
              <span className="block-label mono">3. HUMAN DISPATCH STATUS</span>
              <div className="human-row">
                <span className="avatar">BS</span>
                <div>
                  <strong>Budi S. (Runner Jaksel)</strong>
                  <p>Sedang antri loket cek fisik · Foto resi terkirim</p>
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
          BUAT SIM <span>✳</span> PENDIRIAN PT <span>✳</span> URUS PASPOR <span>✳</span> INSPEKSI MOBIL &amp; RUMAH{' '}
          <span>✳</span> JASA ANTRI SUBUH <span>✳</span> BELANJA PASAR GROSIR <span>✳</span> FOLLOW-UP VENDOR{' '}
          <span>✳</span> DIKERJAKAN ORANG ASLI <span>✳</span>
        </div>
      </div>

      <section className="section wrap" id="flow">
        <div className="section-head">
          <div>
            <div className="eyebrow">
              <span className="dot" /> KENAPA HARUS ORANG?
            </div>
            <h2>Alur kerja MCP -&gt; Orang Lapangan</h2>
          </div>
          <p className="section-sub">
            Kerjaan kasar di Indonesia butuh hadir fisik, antri loket, gesek nomor rangka, tanda tangan basah, dan
            navigasi birokrasi lapangan. Tidak ada API yang bisa menggantikan itu — jadi MCP kami meneruskannya ke
            orang beneran.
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
              <span className="dot" /> 7 CONTOH KASUS DI INDONESIA
            </div>
            <h2>Kerjaan kasar yang bisa di-dispatch</h2>
          </div>
          <p className="section-sub">
            Mulai dari urusan SIM dan PT sampai sertifikat tanah dan legalisir basah. Setiap tiket punya tool MCP
            spesifik dan estimasi SLA yang jelas.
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
              <span className="dot" /> EARLY ACCESS · JABODETABEK &amp; BALI
            </div>
            <h2>Biar AI yang mikir, orang kami yang turun.</h2>
            <p>
              Daftar waitlist untuk akses awal Dirty Hard MCP. Kami buka bertahap per kota supaya setiap tiket tetap
              dikerjakan runner terverifikasi.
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
