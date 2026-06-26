import { PrismaClient } from '@prisma/client'
import Head from 'next/head'
import { useState } from 'react'
import AddScreen from '../components/AddScreen'
import DisplayScreen from '../components/DisplayScreen'

// Inisialisasi Prisma Client untuk berinteraksi dengan database
const prisma = new PrismaClient()

// Fungsi getServerSideProps (Bawaan Next.js): 
// Berjalan di sisi server sebelum halaman dimuat. 
// Mengambil data kontak langsung dari database untuk dikirim sebagai 'props' ke komponen utama.
export const getServerSideProps = async () => {
  const contacts = await prisma.contact.findMany()
  return {
    props: {
      initialContacts: contacts
    }
  }
}

// Komponen utama halaman Home, menerima data 'initialContacts' dari hasil getServerSideProps di atas
export default function Home({ initialContacts }) {
  
  // useState: Menyimpan data kontak secara lokal di dalam komponen ini.
  // Nilai awalnya dari server, dan bisa diupdate secara dinamis tanpa perlu refresh halaman.
  const [contacts, setContacts] = useState(initialContacts)

  // Fungsi getContacts: Mengambil seluruh data kontak terbaru dari API backend
  const getContacts = async () => {
    const resp = await fetch('/api/getAllContacts', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json; charset=utf8'
      }
    })
    const data = await resp.json();
    console.log(data)
    
    // Memperbarui state 'contacts' dengan data terbaru agar tampilan web (UI) otomatis update
    setContacts(data) 
  }

  // Fungsi saveContact: Menyimpan/menambahkan data kontak baru ke database via API
  const saveContact = async (contact) => {
    const response = await fetch('/api/contacts', {
      method: 'POST',
      body: JSON.stringify(contact),
      headers: {
        'Content-Type': 'application/json; charset=utf8'
      }
    })
    
    if (!response.ok) {
      throw new Error(response.statusText)
    }

    // Setelah berhasil menyimpan data baru, ambil ulang data terbaru dari database
    await getContacts() 

    return await response.json()
  }

  // Fungsi delContact: Menghapus data kontak berdasarkan ID
  const delContact = async (contactId) => {
    console.log("contact to delete: " + contactId)
    
    // window.confirm: Menampilkan pop-up peringatan (bawaan browser) sebelum menghapus
    if (window.confirm("Do you want to delete this contact?")) {
      await fetch('/api/deleteContact', {
        method: 'POST',
        body: JSON.stringify({
          id: contactId
        }),
        headers: {
          'Content-Type': 'application/json; charset=utf8'
        }
      })
    }

    // Setelah proses hapus di backend selesai, ambil ulang data terbaru untuk memperbarui tampilan
    await getContacts() 
  }

  return (
    <div className="">
      <Head>
        <title>Contact App</title>
        <meta name="description" content="Created by Connelblaze" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="grid md:grid-cols-3">
        
        {/* Komponen AddScreen: Form untuk tambah kontak. 
            Jika submit berhasil (saveContact jalan), form akan dikosongkan lewat e.target.reset() */}
        <AddScreen 
          contacts={contacts} 
          AddContactFormProps={async (data, e) => {
            try {
              await saveContact(data)
              e.target.reset() 
            } catch (error) {
              console.log(error);
            }
          }} 
        />

        {/* Komponen DisplayScreen: Menampilkan daftar/tabel kontak. 
            Menerima data 'contacts' dan fungsi 'delContact' agar tombol hapus di dalamnya bisa bekerja */}
        <DisplayScreen 
          contacts={contacts} 
          delContact={delContact} 
        />
        
      </div>
    </div>
  )
}
