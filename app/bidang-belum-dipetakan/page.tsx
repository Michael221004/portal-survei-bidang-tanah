import { redirect } from "next/navigation";

// Halaman daftar publik digantikan halaman pencarian. Tautan lama tetap berfungsi.
export default function Page() {
  redirect("/pencarian");
}
