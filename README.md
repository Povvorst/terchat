# Terchat — Simulasi Distributed Chat

SPA React (Vite) + Tailwind CSS + Lucide Icons yang mensimulasikan sebuah
sistem chat terdistribusi langsung di browser, tanpa backend.

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:5173` di **dua tab browser berbeda** (atau dua browser
berbeda), pilih username dan node yang berbeda di masing-masing tab, lalu
kirim pesan — Anda akan melihat pesan tersebut direplikasi secara real-time
ke tab lainnya lewat panel "Log Replikasi" di sisi kanan.

## Build untuk produksi

```bash
npm run build
npm run preview   # opsional, untuk mencoba hasil build secara lokal
```

## Deploy ke Vercel

1. Push folder ini ke sebuah repository Git (GitHub/GitLab/Bitbucket).
2. Di [vercel.com](https://vercel.com), klik **New Project** dan import
   repository tersebut.
3. Vercel akan otomatis mendeteksi framework **Vite** — biarkan default
   *Build Command* (`npm run build`) dan *Output Directory* (`dist`), yang
   juga sudah didefinisikan di `vercel.json`.
4. Klik **Deploy**.

Karena aplikasi ini murni client-side (tidak ada API route/database), tidak
ada environment variable yang perlu diatur.

## Bagaimana simulasi "distributed system" ini bekerja

Karena Vercel hanya meng-hosting aset statis, seluruh perilaku sistem
terdistribusi disimulasikan di sisi client menggunakan Web API bawaan
browser — tidak ada server nyata di baliknya:

- **`BroadcastChannel` API** — berfungsi sebagai "bus jaringan". Setiap tab
  browser yang terbuka pada origin yang sama dianggap sebagai satu *node
  client* yang terhubung ke bus yang sama, sehingga pesan yang dikirim dari
  satu tab langsung diterima tab lainnya.
- **Node Selector** — setiap tab memilih salah satu dari tiga node
  (`Node-Jakarta`, `Node-Singapore`, `Node-Tokyo`). Identitas ini disimpan
  di `sessionStorage` (khusus per-tab), sehingga tiap tab benar-benar
  berperan sebagai node yang independen.
- **Lamport Timestamp** — setiap pesan membawa angka *logical clock*.
  Saat mengirim, counter lokal bertambah satu; saat menerima pesan dari
  node lain, counter di-set menjadi `max(local, diterima) + 1` — pola
  standar algoritma Lamport clock untuk mengurutkan event di sistem
  terdistribusi tanpa jam global.
- **Simulasi latensi** — sebelum sebuah pesan benar-benar disebarkan ke bus,
  ia ditunda beberapa milidetik berdasarkan matriks jarak antar kota (mis.
  Jakarta↔Tokyo lebih lambat dari Jakarta↔Singapura), lalu ditampilkan di
  panel Topologi.
- **Anti-entropy / gossip sync** — saat sebuah tab baru bergabung, ia
  mem-broadcast `sync-request`; setiap tab lain yang aktif membalas dengan
  seluruh riwayat pesannya (`sync-response`), sehingga node yang baru
  bergabung langsung "mengejar" state node lain.
- **Network Partition (mode offline)** — tombol di panel kiri menonaktifkan
  broadcast untuk tab tersebut. Pesan yang dikirim selama offline masuk ke
  antrean lokal (`sessionStorage`) dan ditandai *pending*. Saat
  disambungkan kembali, aplikasi menjalankan proses **reconciliation**:
  setiap pesan dalam antrean disebarkan satu per satu (dengan animasi
  "Syncing…") hingga semua node kembali *eventually consistent*.
- **"IPFS File Sharing"** — file yang diunggah di-hash menggunakan
  `crypto.subtle.digest` (SHA-256) lalu ditampilkan sebagai content
  identifier bergaya IPFS (`Qm...`), untuk mensimulasikan content-addressed
  storage tanpa upload sungguhan ke jaringan IPFS.

## Struktur proyek

```
terchat/
├── index.html
├── vercel.json
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── context/
│   │   └── ChatContext.jsx      # state, BroadcastChannel, Lamport clock, dst.
│   ├── lib/
│   │   └── network.js           # konstanta node/channel, latensi, hashing
│   └── components/
│       ├── Onboarding.jsx
│       ├── Sidebar.jsx
│       ├── NodeControlPanel.jsx
│       ├── NetworkTopology.jsx
│       ├── ChannelSwitcher.jsx
│       ├── ChatArea.jsx
│       ├── MessageBubble.jsx
│       ├── MessageInput.jsx
│       ├── EmojiPicker.jsx
│       ├── RightPanel.jsx
│       ├── ActiveUsers.jsx
│       └── ReplicationLog.jsx
```

## Catatan

- Proyek ini ditulis dalam `.jsx` (bukan `.tsx`) agar dapat langsung
  dijalankan tanpa konfigurasi TypeScript tambahan. Struktur komponennya
  sudah modular sehingga mudah dikonversi ke TypeScript bila diperlukan.
- Karena ini simulasi client-side, "node" yang berbeda sebenarnya berjalan
  di browser/tab yang sama — cocok untuk demo, pembelajaran konsep sistem
  terdistribusi, atau prototyping UI, bukan pengganti sistem terdistribusi
  produksi yang sesungguhnya.
