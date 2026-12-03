import { redirect } from "next/navigation";
import { getKelurahanBySlug } from "@/lib/kelurahan";

// Halaman daftar per kelurahan digantikan halaman pencarian. Tautan lama tetap berfungsi.
export default async function Page({ params }: { params: Promise<{ kelurahan: string }> }) {
  const { kelurahan: slug } = await params;
  const wilayah = getKelurahanBySlug(slug);
  redirect(wilayah ? `/pencarian?kelurahan=${encodeURIComponent(wilayah.nama)}` : "/pencarian");
}
