'use client'
import { useEffect, useMemo, useRef, useState } from 'react'

/* Data produk: nama, kategori, harga, stok, deskripsi, dan tag sama persis dengan versi lama.
   Yang berubah hanya foto: sekarang foto asli dari Pexels yang disimpan lokal (lihat CREDITS.md). */
const IMG = {
  rak: '/images/products/rak-sepatu-1200.webp',
  mesin: '/images/products/mesin-rumput-1200.webp',
  kaos: '/images/products/kaos-desain-1200.webp'
}
const seed = [
  { id: 1, name: 'Rak Sepatu Bertingkat', cat: 'TKR · Perlengkapan Rumah', price: 249000, stock: 12, img: IMG.rak, desc: 'Rak sepatu bertingkat kokoh, hemat ruang, finishing rapi. Cocok untuk rumah, kos, dan sekolah.', tag: 'Best Seller' },
  { id: 2, name: 'Mesin Rumput Elektrik', cat: 'TITL · Peralatan Taman', price: 499000, stock: 5, img: IMG.mesin, desc: 'Mesin pemotong rumput rakitan TITL dengan pelindung keselamatan. Diuji pembimbing sebelum dikirim.', tag: 'Uji Keselamatan' },
  { id: 3, name: 'Kaos Desain Kreatif', cat: 'DKV · Fashion', price: 149000, stock: 30, img: IMG.kaos, desc: 'Kaos bahan nyaman dengan desain grafis orisinal DKV. Bisa custom desain kelas & komunitas.', tag: 'Custom Desain' }
]
const DEFAULT_WA = '6282326758759'
const OLD_WA = ['62858','75061912'].join('') // nomor lama, dimigrasi otomatis
const PAYMENTS = ['Transfer Bank', 'E-Wallet (DANA/OVO/GoPay)', 'QRIS', 'COD (Bayar di Tempat)']

// Foto lama (Unsplash) yang mungkin masih tersimpan di localStorage pengunjung lama → ganti ke foto baru.
const OLD_IMG = {
  'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=900&q=80': IMG.rak,
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=900&q=80': IMG.mesin,
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900&q=80': IMG.kaos
}

const rp = n => 'Rp' + Number(n || 0).toLocaleString('id-ID')
const srcSet = src => (/-1200\.webp$/.test(src || '') ? `${src.replace('-1200.webp', '-600.webp')} 600w, ${src} 1200w` : undefined)
const WA_PATH = 'M19.906 7.093a10.09 10.09 0 0 0-7.16-2.965c-5.522 0-10.016 4.495-10.016 10.017 0 1.765.462 3.49 1.338 5.01L2.644 24l4.994-1.31a10 10 0 0 0 4.78 1.22h.004c5.518 0 10.01-4.494 10.01-10.018 0-2.676-1.04-5.192-2.934-7.084zM12.422 22.228h-.004a8.3 8.3 0 0 1-4.237-1.16l-.304-.18-3.149.826.84-3.07-.198-.314a8.286 8.286 0 0 1-1.272-4.42c0-4.58 3.728-8.306 8.31-8.306 2.22 0 4.305.865 5.874 2.435a8.25 8.25 0 0 1 2.433 5.88c0 4.58-3.727 8.309-8.293 8.309zm4.55-6.222c-.25-.125-1.475-.727-1.703-.81-.228-.084-.395-.125-.562.125-.167.25-.645.81-.79.977-.146.166-.292.187-.54.062-.25-.125-1.052-.387-2.004-1.235-.74-.66-1.24-1.475-1.385-1.724-.145-.25-.015-.384.11-.51.112-.111.25-.29.374-.436.125-.145.167-.25.25-.416.083-.167.042-.312-.02-.437-.063-.125-.563-1.357-.771-1.858-.203-.487-.41-.42-.562-.428h-.48c-.167 0-.436.063-.666.312-.228.25-.873.853-.873 2.08 0 1.226.894 2.41 1.018 2.576.125.167 1.76 2.686 4.264 3.766.596.257 1.06.41 1.423.525.598.19 1.142.163 1.572.1.48-.072 1.475-.603 1.683-1.186.208-.582.208-1.08.146-1.186-.063-.104-.23-.166-.48-.29z'

const WaIcon = ({ size = 20 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d={WA_PATH} /></svg>
)
const Icon = ({ d, size = 20 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)
const ICONS = {
  bag: <><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></>,
  card: <><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" /></>,
  tools: <><path d="M14.5 6.5a3.5 3.5 0 0 0-4.6 4.6L4 17l3 3 5.9-5.9a3.5 3.5 0 0 0 4.6-4.6l-2.2 2.2-2.1-.7-.7-2.1z" /></>,
  close: <><path d="M6 6l12 12M18 6L6 18" /></>,
  trash: <><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" /></>
}

export default function Page() {
  const [products, setProducts] = useState(seed)
  const [wa, setWa] = useState(DEFAULT_WA)
  const [cart, setCart] = useState({})
  const [view, setViewState] = useState('shop')
  const [detail, setDetail] = useState(null)
  const [form, setForm] = useState({ name: '', addr: '', pay: 'Transfer Bank' })
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('Semua')
  const [toast, setToast] = useState('')
  const [invoice, setInvoice] = useState(null)
  const loaded = useRef(false)
  const dialogRef = useRef(null)
  const lastFocus = useRef(null)
  const toastTimer = useRef(null)

  // Muat data dari localStorage (kunci 'nafasya' sama seperti versi lama) + keranjang.
  useEffect(() => {
    try {
      const s = localStorage.getItem('nafasya')
      if (s) {
        const d = JSON.parse(s)
        if (Array.isArray(d.products)) setProducts(d.products.map(p => (OLD_IMG[p.img] ? { ...p, img: OLD_IMG[p.img] } : p)))
        if (typeof d.wa === 'string') setWa(d.wa.replace(/\D/g,'') === OLD_WA ? DEFAULT_WA : d.wa)
      }
      const c = localStorage.getItem('nafasya-cart')
      if (c) setCart(JSON.parse(c) || {})
    } catch {}
    loaded.current = true
    const fromHash = () => {
      const h = window.location.hash.replace('#', '')
      if (h === 'keranjang') setViewState('cart')
      else if (h === 'admin') setViewState('admin')
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [])

  useEffect(() => {
    if (!loaded.current) return
    try { localStorage.setItem('nafasya-cart', JSON.stringify(cart)) } catch {}
  }, [cart])

  const save = (p, w) => {
    setProducts(p); setWa(w)
    try { localStorage.setItem('nafasya', JSON.stringify({ products: p, wa: w })) } catch {}
  }

  const setView = v => {
    setViewState(v)
    const hash = v === 'cart' ? '#keranjang' : v === 'admin' ? '#admin' : ''
    history.replaceState(null, '', window.location.pathname + hash)
    window.scrollTo({ top: 0 })
  }

  const items = Object.entries(cart).map(([id, qty]) => ({ p: products.find(x => x.id == id), qty })).filter(x => x.p && x.qty > 0)
  const total = items.reduce((a, x) => a + x.p.price * x.qty, 0)
  const count = items.reduce((a, x) => a + x.qty, 0)

  const cats = useMemo(() => ['Semua', ...Array.from(new Set(products.map(p => p.cat).filter(Boolean)))], [products])
  const shown = products.filter(p => {
    const t = q.trim().toLowerCase()
    const okQ = !t || [p.name, p.cat, p.tag].some(v => String(v || '').toLowerCase().includes(t))
    return okQ && (cat === 'Semua' || p.cat === cat)
  })
  useEffect(() => { if (!cats.includes(cat)) setCat('Semua') }, [cats, cat])

  const notify = msg => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2200)
  }
  const add = p => {
    setCart(c => ({ ...c, [p.id]: (c[p.id] || 0) + 1 }))
    notify(`${p.name} ditambahkan ke keranjang`)
  }
  const setQty = (id, qty) => setCart(c => {
    const n = { ...c }
    if (qty > 0) n[id] = qty
    else delete n[id]
    return n
  })

  const message = (inv = invoice) => {
    const src = inv ? inv.items : items.map(x => ({ name: x.p.name, price: x.p.price, qty: x.qty }))
    const lines = src.map(x => `- ${x.name} x${x.qty} = ${rp(x.price * x.qty)}`).join('\n')
    const head = inv ? `Halo Nafasya Store, saya mau pesan.\nInvoice: ${inv.no} (${inv.date})` : 'Halo Nafasya Store, saya mau pesan:'
    return `${head}\n${lines}\nTotal: ${rp(inv ? inv.total : total)}\nNama: ${inv ? inv.name : form.name}\nAlamat: ${inv ? inv.addr : form.addr}\nMetode pembayaran: ${inv ? inv.pay : form.pay}`
  }
  const checkout = e => {
    e.preventDefault()
    if (!items.length) return
    const now = new Date()
    setInvoice({
      no: 'NFS-' + now.getFullYear() + String(now.getMonth()+1).padStart(2,'0') + String(now.getDate()).padStart(2,'0') + '-' + String(now.getHours()).padStart(2,'0') + String(now.getMinutes()).padStart(2,'0') + String(now.getSeconds()).padStart(2,'0'),
      date: now.toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' }),
      items: items.map(x => ({ name: x.p.name, price: x.p.price, qty: x.qty })),
      total, name: form.name, addr: form.addr, pay: form.pay
    })
    window.scrollTo({ top: 0 })
  }
  const sendWa = () => window.open(`https://wa.me/${wa.replace(/\D/g, '')}?text=${encodeURIComponent(message())}`, '_blank', 'noopener')
  const downloadInvoice = () => {
    const blob = new Blob([`NAFASYA STORE\nNOTA / INVOICE ${invoice.no}\n${invoice.date}\n\nNama: ${invoice.name}\nAlamat: ${invoice.addr}\nMetode pembayaran: ${invoice.pay}\n\n${invoice.items.map(x => `${x.name} x${x.qty} @ ${rp(x.price)} = ${rp(x.price*x.qty)}`).join('\n')}\n\nTOTAL: ${rp(invoice.total)}\n`], { type: 'text/plain;charset=utf-8' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `invoice-${invoice.no}.txt`; a.click(); URL.revokeObjectURL(a.href)
  }

  // Detail produk memakai <dialog> bawaan browser: fokus terkunci di dalam, Esc menutup.
  const openDetail = p => { lastFocus.current = document.activeElement; setDetail(p) }
  const closeDetail = () => dialogRef.current?.close()
  useEffect(() => {
    const d = dialogRef.current
    if (detail && d && !d.open) d.showModal()
  }, [detail])

  return (
    <>
      <a className="skip" href="#konten">Lewati ke konten</a>
      <header className="top">
        <div className="wrap top-in">
          <button className="logo" onClick={() => setView('shop')} aria-label="Nafasya Store, ke katalog">
            nafasya<span>store</span>
          </button>
          <nav aria-label="Navigasi utama">
            <button className={view === 'shop' ? 'nav on' : 'nav'} aria-current={view === 'shop' ? 'page' : undefined} onClick={() => setView('shop')}>Katalog</button>
            <button className={view === 'admin' ? 'nav on' : 'nav'} aria-current={view === 'admin' ? 'page' : undefined} onClick={() => setView('admin')}>Admin</button>
            <button className={view === 'cart' ? 'nav cart-btn on' : 'nav cart-btn'} aria-current={view === 'cart' ? 'page' : undefined} onClick={() => setView('cart')} aria-label={`Keranjang, ${count} barang`}>
              <Icon d={ICONS.bag} /><span className="cart-label">Keranjang</span><span className="count" aria-hidden="true">{count}</span>
            </button>
          </nav>
        </div>
      </header>

      <main id="konten">
        {view === 'shop' && <>
          <section className="hero">
            <div className="wrap hero-in">
              <div className="hero-copy">
                <p className="eyebrow">Karya siswa TKR · TITL · DKV</p>
                <h1>Belanja cantik, karya nyata.</h1>
                <p className="lead">Rak sepatu, mesin rumput, dan kaos desain kreatif dalam satu toko. Checkout gampang, langsung chat WhatsApp.</p>
                <div className="hero-cta">
                  <a className="btn" href="#katalog">Lihat katalog</a>
                  <button className="btn ghost" onClick={() => setView('cart')}>Buka keranjang{count ? ` (${count})` : ''}</button>
                </div>
              </div>
              <div className="hero-media">
                <img className="m1" src={IMG.rak} srcSet={srcSet(IMG.rak)} sizes="(max-width: 860px) 100vw, 520px" alt="Rak sepatu merah muda berisi deretan sepatu yang tersusun rapi" />
                <img className="m2" src="/images/products/mesin-rumput-600.webp" alt="Mesin pemotong rumput oranye di atas halaman berumput" />
                <img className="m3" src="/images/products/kaos-desain-600.webp" alt="Kaos putih bergambar tanaman tergantung di rak baju" />
              </div>
            </div>
          </section>

          <section className="perks" aria-label="Keunggulan">
            <ul className="wrap perks-in">
              <li><span className="perk-ic"><WaIcon /></span><div><b>Pesan lewat WhatsApp</b><span>Pesanan langsung terkirim ke toko</span></div></li>
              <li><span className="perk-ic"><Icon d={ICONS.card} /></span><div><b>Transfer, e-wallet, QRIS, COD</b><span>Pilih saat checkout</span></div></li>
              <li><span className="perk-ic"><Icon d={ICONS.tools} /></span><div><b>Dibuat siswa TKR · TITL · DKV</b><span>Karya praktik yang siap pakai</span></div></li>
            </ul>
          </section>

          <section className="catalog wrap" id="katalog" aria-labelledby="judul-katalog">
            <div className="catalog-head">
              <div>
                <h2 id="judul-katalog">Katalog</h2>
                <p className="muted" aria-live="polite">{shown.length} produk{cat !== 'Semua' ? ` di ${cat}` : ''}{q.trim() ? ` untuk “${q.trim()}”` : ''}</p>
              </div>
              <label className="search">
                <span className="sr">Cari produk</span>
                <Icon d={ICONS.search} size={18} />
                <input type="search" placeholder="Cari produk..." value={q} onChange={e => setQ(e.target.value)} />
              </label>
            </div>
            <div className="chips" role="group" aria-label="Filter kategori">
              {cats.map(c => (
                <button key={c} className={cat === c ? 'chip on' : 'chip'} aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>
              ))}
            </div>

            {shown.length ? (
              <ul className="grid">
                {shown.map(p => (
                  <li key={p.id} className="card">
                    <button className="card-media" onClick={() => openDetail(p)} aria-label={`Lihat detail ${p.name}`}>
                      <img src={p.img} srcSet={srcSet(p.img)} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px" alt={`Foto produk ${p.name}`} loading="lazy" width="1200" height="900" />
                      {p.tag && <span className="badge">{p.tag}</span>}
                    </button>
                    <div className="card-body">
                      <p className="cat">{p.cat}</p>
                      <h3>{p.name}</h3>
                      <p className="desc">{p.desc}</p>
                      <div className="price-row">
                        <span className="price">{rp(p.price)}</span>
                        <span className="stock">Stok {p.stock}</span>
                      </div>
                      <div className="card-actions">
                        <button className="btn ghost sm" onClick={() => openDetail(p)}>Detail</button>
                        <button className="btn sm" onClick={() => add(p)}>+ Keranjang</button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="empty">
                <p><b>Produk tidak ditemukan.</b></p>
                <p className="muted">Coba kata kunci lain atau pilih kategori “Semua”.</p>
                <button className="btn ghost sm" onClick={() => { setQ(''); setCat('Semua') }}>Reset pencarian</button>
              </div>
            )}
          </section>

          <section className="how wrap" aria-labelledby="judul-cara">
            <h2 id="judul-cara">Cara pesan</h2>
            <ol className="steps">
              <li><span>1</span><div><b>Pilih produk</b><p>Tambahkan barang ke keranjang dan atur jumlahnya.</p></div></li>
              <li><span>2</span><div><b>Isi nama & alamat</b><p>Pilih metode pembayaran: transfer bank, e-wallet, QRIS, atau COD.</p></div></li>
              <li><span>3</span><div><b>Kirim lewat WhatsApp</b><p>Pesan pesanan tersusun otomatis, tinggal tekan kirim.</p></div></li>
            </ol>
          </section>
        </>}

        {view === 'cart' && (
          <section className="wrap page" aria-labelledby="judul-keranjang">
            <h1 id="judul-keranjang" className="page-title">Keranjang & Checkout</h1>
            {invoice ? (
              <div className="invoice-wrap">
                <article className="invoice" aria-label="Nota invoice">
                  <div className="inv-head"><div><p className="logo static inv-logo">nafasya<span>store</span></p><p className="muted">Nota / Invoice</p></div><div className="inv-meta"><b>{invoice.no}</b><span>{invoice.date}</span></div></div>
                  <dl className="inv-buyer"><div><dt>Nama</dt><dd>{invoice.name}</dd></div><div><dt>Alamat</dt><dd>{invoice.addr}</dd></div><div><dt>Metode pembayaran</dt><dd>{invoice.pay}</dd></div></dl>
                  <table className="inv-table"><thead><tr><th>Barang</th><th>Qty</th><th>Harga</th><th>Subtotal</th></tr></thead><tbody>{invoice.items.map((x,i)=>(<tr key={i}><td>{x.name}</td><td>{x.qty}</td><td>{rp(x.price)}</td><td>{rp(x.price*x.qty)}</td></tr>))}</tbody><tfoot><tr><td colSpan="3">Total</td><td>{rp(invoice.total)}</td></tr></tfoot></table>
                  <p className="note">Terima kasih sudah belanja di Nafasya Store.</p>
                </article>
                <div className="inv-actions no-print">
                  <button className="btn ghost" onClick={() => window.print()}>Cetak invoice</button>
                  <button className="btn ghost" onClick={downloadInvoice}>Unduh invoice</button>
                  <button className="btn wa" onClick={sendWa}><WaIcon /> Kirim ke WhatsApp toko</button>
                  <button className="btn ghost" onClick={() => setInvoice(null)}>Kembali ke keranjang</button>
                </div>
              </div>
            ) : items.length ? (
              <div className="cart-layout">
                <ul className="cart-list" aria-label="Isi keranjang">
                  {items.map(x => (
                    <li key={x.p.id} className="cart-item">
                      <img src={x.p.img} alt={`Foto produk ${x.p.name}`} width="120" height="90" />
                      <div className="ci-info">
                        <p className="cat">{x.p.cat}</p>
                        <h3>{x.p.name}</h3>
                        <p className="muted">{rp(x.p.price)} / pcs</p>
                      </div>
                      <div className="ci-qty" role="group" aria-label={`Jumlah ${x.p.name}`}>
                        <button onClick={() => setQty(x.p.id, x.qty - 1)} aria-label={`Kurangi ${x.p.name}`}>−</button>
                        <output aria-live="polite">{x.qty}</output>
                        <button onClick={() => setQty(x.p.id, x.qty + 1)} aria-label={`Tambah ${x.p.name}`}>+</button>
                      </div>
                      <b className="ci-sub">{rp(x.p.price * x.qty)}</b>
                      <button className="ci-del" onClick={() => setQty(x.p.id, 0)} aria-label={`Hapus ${x.p.name} dari keranjang`}><Icon d={ICONS.trash} size={18} /><span>Hapus</span></button>
                    </li>
                  ))}
                </ul>

                <form className="summary" onSubmit={checkout}>
                  <h2>Ringkasan pesanan</h2>
                  <dl className="totals">
                    <div><dt>{count} barang</dt><dd>{rp(total)}</dd></div>
                    <div className="grand"><dt>Total</dt><dd>{rp(total)}</dd></div>
                  </dl>
                  <label className="field">
                    <span>Nama</span>
                    <input required autoComplete="name" placeholder="Nama lengkap" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                  </label>
                  <label className="field">
                    <span>Alamat pengiriman</span>
                    <textarea required rows={3} autoComplete="street-address" placeholder="Jalan, nomor rumah, kelurahan, kota" value={form.addr} onChange={e => setForm({ ...form, addr: e.target.value })} />
                  </label>
                  <fieldset className="pay">
                    <legend>Metode pembayaran</legend>
                    {PAYMENTS.map(m => (
                      <label key={m} className={form.pay === m ? 'pay-opt on' : 'pay-opt'}>
                        <input type="radio" name="pay" value={m} checked={form.pay === m} onChange={() => setForm({ ...form, pay: m })} />
                        <span>{m}</span>
                      </label>
                    ))}
                  </fieldset>
                  <button type="submit" className="btn wa">Buat nota / invoice</button>
                  <p className="note">Nota/invoice tampil dulu untuk dicetak atau diunduh, baru dikirim ke WhatsApp toko.</p>
                  <details className="preview">
                    <summary>Lihat isi pesan</summary>
                    <pre>{message()}</pre>
                  </details>
                </form>
              </div>
            ) : (
              <div className="empty big">
                <Icon d={ICONS.bag} size={36} />
                <p><b>Keranjang kosong.</b></p>
                <p className="muted">Belum ada barang di keranjang.</p>
                <button className="btn" onClick={() => setView('shop')}>Lihat katalog</button>
                <button className="btn wa" disabled><WaIcon /> Checkout via WhatsApp</button>
              </div>
            )}
          </section>
        )}

        {view === 'admin' && (
          <section className="wrap page" aria-labelledby="judul-admin">
            <div className="admin-head">
              <div>
                <h1 id="judul-admin" className="page-title">Admin Panel</h1>
                <p className="muted">Tanpa login, khusus demo. Perubahan tersimpan di browser ini.</p>
              </div>
              <div className="admin-actions">
                <button className="btn" onClick={() => save([...products, { id: Date.now(), name: 'Produk Baru', cat: 'Umum', price: 50000, stock: 10, img: seed[0].img, desc: 'Deskripsi produk', tag: 'Baru' }], wa)}>+ Tambah Barang</button>
                <button className="btn ghost" onClick={() => save(seed, DEFAULT_WA)}>Reset Demo</button>
              </div>
            </div>

            <div className="admin-box">
              <label className="field">
                <span>Nomor WhatsApp toko</span>
                <input inputMode="tel" value={wa} onChange={e => save(products, e.target.value)} />
              </label>
            </div>

            <ul className="admin-list">
              {products.map((p, i) => {
                const set = (f, v) => { const n = [...products]; n[i] = { ...p, [f]: v }; save(n, wa) }
                const F = (f, label, type = 'text') => (
                  <label className={`field f-${f}`}>
                    <span>{label}</span>
                    <input type={type} value={p[f]} onChange={e => set(f, type === 'number' ? +e.target.value : e.target.value)} />
                  </label>
                )
                return (
                  <li key={p.id} className="admin-item">
                    <img src={p.img} alt={`Pratinjau foto ${p.name}`} width="160" height="120" />
                    <div className="admin-fields">
                      {F('name', 'Nama produk')}
                      {F('cat', 'Kategori')}
                      {F('price', 'Harga (Rp)', 'number')}
                      {F('stock', 'Stok', 'number')}
                      {F('tag', 'Label')}
                      {F('img', 'URL / path foto')}
                      <label className="field f-desc">
                        <span>Deskripsi</span>
                        <textarea rows={2} value={p.desc} onChange={e => set('desc', e.target.value)} />
                      </label>
                    </div>
                    <button className="btn danger sm" onClick={() => save(products.filter(x => x.id !== p.id), wa)} aria-label={`Hapus ${p.name}`}>Hapus</button>
                  </li>
                )
              })}
            </ul>
            {!products.length && <p className="muted">Belum ada produk. Tekan “+ Tambah Barang” atau “Reset Demo”.</p>}
          </section>
        )}
      </main>

      <dialog ref={dialogRef} className="detail" aria-labelledby="detail-title" onClose={() => { setDetail(null); lastFocus.current?.focus?.() }} onClick={e => { if (e.target === e.currentTarget) closeDetail() }}>
        {detail && (
          <div className="detail-in">
            <button className="icon-btn close" onClick={closeDetail} aria-label="Tutup detail"><Icon d={ICONS.close} /></button>
            <img src={detail.img} srcSet={srcSet(detail.img)} sizes="(max-width: 760px) 100vw, 460px" alt={`Foto produk ${detail.name}`} />
            <div className="detail-body">
              {detail.tag && <span className="badge inline">{detail.tag}</span>}
              <p className="cat">{detail.cat}</p>
              <h2 id="detail-title">{detail.name}</h2>
              <p className="price big">{rp(detail.price)}</p>
              <p>{detail.desc}</p>
              <p className="muted">Stok {detail.stock} · {detail.cat}</p>
              <button className="btn" onClick={() => { add(detail); closeDetail() }}>+ Keranjang</button>
            </div>
          </div>
        )}
      </dialog>

      <div className={toast ? 'toast show' : 'toast'} role="status" aria-live="polite">{toast}</div>

      <footer className="foot">
        <div className="wrap foot-in">
          <p className="logo static">nafasya<span>store</span></p>
          <p>Nafasya Store · Demo karya siswa · Harga dapat berubah</p>
          <p className="small">Foto produk: Pexels (Robin, Joel Hägele, Berna). Detail di CREDITS.md.</p>
        </div>
      </footer>
    </>
  )
}
