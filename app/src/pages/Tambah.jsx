import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const API = "http://localhost:8000"
const AWAL = { judul: '', kategori: '', teknologi: '', tahun: '', tautan: '', }

export default function Tambah() {
  const { tambah } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState('')
  const [memuat, setMemuat] = useState(false)
  const [hasil, setHasil] = useState(null)
  const kendali = useRef(null)

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function saranKategori() {
    kendali.current = new AbortController()
    setMemuat(true)
    setGalat('')
    setHasil(null)

    try {
      const r = await fetch(`${API}/saran-kategori`, {
        method: "POST",
        signal: kendali.current.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          judul: form.judul,
          teknologi: form.teknologi
        })
      })

      if (!r.ok) throw new Error(r.status)

      const data = await r.json()
      setHasil(data)
      setForm(f => ({ ...f, kategori: data.kategori }))

    } catch (e) {
      if (e.name !== "AbortError") {
        setGalat("Gagal, Coba lagi.")
      }
    } finally {
      setMemuat(false)
    }
  }

  const simpan = async (e) => {
    e.preventDefault()
    setGalat('')

    if (form.judul.trim().length < 3) {
      setGalat('Judul wajib diisi, minimal 3 karakter.')
      return
    }
    try {
      await tambah({ ...form, judul: form.judul.trim() })
      navigate('/koleksi')
    } catch (err) {
      setGalat(err.message)
    }
  }


  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Proyek</h1>

      <label htmlFor="judul">Judul</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} />
      {galat && <p role="alert">{galat}</p>}

      <label htmlFor="kategori">Kategori</label>
      <select id="kategori" name="kategori" value={form.kategori} onChange={ubah}>
        <option></option>
        <option>Adventure</option>
        <option>Platformer</option>
        <option>Puzzle</option>
        <option>RPG</option>
        <option>Shooter</option>
        <option>Racing</option>
      </select>

      <label htmlFor="teknologi">Teknologi</label>
      <input id="teknologi" name="teknologi" value={form.teknologi} onChange={ubah} />

      <button
        type="button"
        onClick={saranKategori}
        disabled={memuat}
      >
        Saran Kategori AI
      </button>

      {memuat && (
        <>
          <p>Memuat, perkiraan waktu hingga 60 detik...</p>
          <button
            type="button"
            onClick={() => kendali.current.abort()}
          >
            Batalkan
          </button>
        </>
      )}

      {hasil && (
        <p>Dibuat AI: {hasil.kategori}</p>
      )}


      <label htmlFor="tahun">Tahun</label>
      <input id="tahun" name="tahun" type="number" value={form.tahun} onChange={ubah} />

      <label htmlFor="tautan">Tautan</label>
      <input id="tautan" name="tautan" value={form.tautan} onChange={ubah} />

      <button type="submit">Simpan</button>
    </form>
  )
}