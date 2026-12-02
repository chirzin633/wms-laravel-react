import Swal from "sweetalert2";

// confirm sukses dan error
const baseStyle = {
  confirmButtonColor: "#163a4a",
  cancelButtonColor: "#6e7b80",
  reverseButtons: true,
};

// confirm delete
export function confirmDelete(options = {}) {
  const {
    title = "Hapus data ini?",
    text = "Data yang dihapus tidak bisa dikembalikan.",
  } = options;

  return Swal.fire({
    ...baseStyle,
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Ya, Hapus",
    cancelButtonText: "Batal",
  }).then((result) => result.isConfirmed);
}

// Konfirmasi aksi status: approve, confirm, kirim, dst.
export function confirmAction(options = {}) {
  const { title, text, confirmButtonText = "Ya, Lanjutkan" } = options;

  return Swal.fire({
    ...baseStyle,
    title,
    text,
    icon: "question",
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: "Batal",
  }).then((result) => result.isConfirmed);
}

// Notifikasi sukses
export function showSuccess(message) {
  return Swal.fire({
    ...baseStyle,
    title: "Berhasil",
    text: message,
    icon: "success",
  });
}

// Notifikasi error: tampilkan pesan dari backend
export function showError(message = "Terjadi kesalahan. Silakan coba lagi.") {
  return Swal.fire({
    ...baseStyle,
    title: "Gagal",
    text: message,
    icon: "error",
  });
}
