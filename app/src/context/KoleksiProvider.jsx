import { useEffect, useState } from 'react'
import { KoleksiContext } from './KoleksiContext.js'

const API = 'http://localhost:8000'

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [kategori, setKategori] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  async function muat() {
    try {
      const res = await fetch(`${API}/item`)
      const resKategori = await fetch(`${API}/kategori`)

      if (!res.ok || !resKategori.ok) {
        throw new Error('Gagal memuat data')
      }

      const data = await res.json()
      const daftarKategori = await resKategori.json()

      setKategori(daftarKategori)
      setItems(data.map(item => ({
        ...item,
        id: String(item.id),
        kategori: daftarKategori.find(k => k.id === item.kategori_id)?.nama
      })))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
  }, [])

  const tambah = async (item) => {
    const k = kategori.find(k => k.nama === item.kategori)

    if (!k) throw new Error('Kategori tidak ditemukan')

    const res = await fetch(`${API}/item`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...item,
        tahun: Number(item.tahun),
        kategori_id: k.id
      })
    })

    if (!res.ok) throw new Error('Gagal menambahkan game')

    await muat()
  }

  const hapus = async (id) => {
    const res = await fetch(`${API}/item/${id}`, {
      method: 'DELETE'
    })

    if (!res.ok) throw new Error('Gagal menghapus game')

    await muat()
  }

  return (
    <KoleksiContext.Provider value={{ items, loading, error, tambah, hapus }}>
      {children}
    </KoleksiContext.Provider>
  )
}