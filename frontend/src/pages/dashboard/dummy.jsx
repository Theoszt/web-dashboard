import { Link } from "react-router-dom";

export default function NotFound({
  title = "404 Not Found",
  subtitle = "Kami sedang membantu menemukan halaman yang kamu cari",
  maintenance = false,
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-6">
      <div className="max-w-xl text-center">
        <img
          src="https://cdn.dribbble.com/userupload/37356119/file/original-2f5dd17375602ca3b84d3e48e257a079.png?resize=752x&vertical=center"
          alt="404 Illustration"
          className="mx-auto w-[320px] mb-8"
        />

  
        <h1 className="text-4xl font-bold text-gray-800 mb-3">
          {maintenance ? "Sedang Pemeliharaan" : title}
        </h1>

        <p className="text-gray-500 mb-8">
          {maintenance
            ? "Sistem sedang dalam perbaikan. Silakan kembali beberapa saat lagi."
            : subtitle}
        </p>

        {!maintenance && (
          <Link
            to="/"
            className="inline-block px-6 py-3 rounded-lg bg-[#2a9db5] text-white font-semibold hover:opacity-90 transition"
          >
            Kembali ke Beranda
          </Link>
        )}
      </div>
    </div>
  );
}
