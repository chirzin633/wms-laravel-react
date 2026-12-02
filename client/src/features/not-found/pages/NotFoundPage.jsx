import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-semibold text-text-primary">
        Halaman tidak ditemukan.
      </h1>
      <Link to="/dashboard" className="text-brand underline">
        Kembali ke Dashboard
      </Link>
    </div>
  );
}
