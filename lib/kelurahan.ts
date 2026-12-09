export const wilayahBitung = [
  { kecamatan: "Aertembaga", kelurahan: ["Aertembaga", "Aertembaga Satu", "Aertembaga Dua", "Kasawari", "Makawidey", "Pateten", "Pateten Satu", "Pateten Dua", "Pinangunian", "Tandurusa", "Winenet", "Winenet Satu", "Winenet Dua"] },
  { kecamatan: "Girian", kelurahan: ["Girian Atas", "Girian Bawah", "Girian Indah", "Girian Permai", "Girian Weru", "Girian Weru Dua", "Girian Weru Satu", "Wangurer"] },
  { kecamatan: "Lembeh Selatan", kelurahan: ["Batulubang", "Dorbolaang", "Kelapa Dua", "Pancuran", "Papusungan", "Pasir Panjang", "Paudean"] },
  { kecamatan: "Lembeh Utara", kelurahan: ["Batukota", "Binuang", "Gunung Woka", "Kareko", "Lirang", "Mawali", "Motto", "Nusu", "Pintukota", "Posokan"] },
  { kecamatan: "Madidir", kelurahan: ["Kadoodan", "Madidir", "Madidir Unet", "Madidir Ure", "Madidir Weru", "Paceda", "Wangurer Barat", "Wangurer Timur", "Wangurer Utara"] },
  { kecamatan: "Maesa", kelurahan: ["Bitung Barat", "Bitung Barat Satu", "Bitung Barat Dua", "Bitung Tengah", "Bitung Timur", "Kakenturuan", "Kakenturan Satu", "Kakenturan Dua", "Pakadoodan", "Pateten Tiga"] },
  { kecamatan: "Matuari", kelurahan: ["Manembo-Nembo", "Manembo-Nembo Atas", "Manembo-Nembo Bawah", "Manembo-Nembo Tengah", "Sagerat", "Sagerat Weru Satu", "Sagerat Weru Dua", "Tanjung Merah", "Tendeki"] },
  { kecamatan: "Ranowulu", kelurahan: ["Apela Satu", "Apela Dua", "Batu Putih", "Batuputih Atas", "Batuputih Bawah", "Danowudu", "Duasudara", "Karondoran", "Kumersot", "Pinasungkulan", "Pinokalan", "Tewaan"] },
] as const;

export function slugifyKelurahan(name: string) {
  return name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function getKelurahanBySlug(slug: string) {
  for (const wilayah of wilayahBitung) {
    const nama = wilayah.kelurahan.find((item) => slugifyKelurahan(item) === slug);
    if (nama) return { nama, kecamatan: wilayah.kecamatan };
  }
  return null;
}
