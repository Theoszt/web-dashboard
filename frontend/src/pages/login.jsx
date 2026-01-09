import { useNavigate } from "react-router-dom";
import { useState } from "react";

import surabayaImg from "../assets/surabaya.png";
import headerImg from "../assets/header.png";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:8000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        alert("Email atau password salah");
        return;
      }

      const data = await res.json();
      localStorage.setItem("access_token", data.access_token);
      navigate("/");
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat login");
    }
  };

  return (
    <div className="flex h-screen bg-white">
     
        <div className="hidden lg:flex lg:flex-[1.2] lg:items-center lg:justify-center">
            <img
                src={surabayaImg}
                alt="Surabaya"
                className="w-[95%] max-w-[820px] scale-[1.35] object-contain"
            />
        </div>


      <div className="flex flex-1 relative items-center justify-center">
     
        <div className="absolute top-6 left-1/2 -translate-x-1/2">
          <img src={headerImg} alt="Logo Disperinaker" className="h-20 sm:h-24 md:h-32" />
        </div>

        <form onSubmit={handleSubmit} className="w-[430px] p-[36px] border-2 border-primary rounded-[18px] bg-white shadow-xl">
            <h2 className="text-center text-[26px] font-semibold text-gray-800 mb-[26px]">Selamat Datang!</h2>

            <div className="space-y-[18px]">
                <div>
                <label htmlFor="email" className="block text-[14px] text-gray-700 mb-[8px]">Alamat Email</label>
                <input id="email" type="email" placeholder="email@example.com" value={email} onChange={(e)=>setEmail(e.target.value)} required className="w-full px-[14px] py-[12px] rounded-[10px] border border-gray-300 text-[14px] focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"/>
                </div>

                <div>
                <label htmlFor="password" className="block text-[14px] text-gray-700 mb-[8px]">Kata Sandi</label>
                <input id="password" type="password" placeholder="••••••••" value={password} onChange={(e)=>setPassword(e.target.value)} required className="w-full px-[14px] py-[12px] rounded-[10px] border border-gray-300 text-[14px] focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"/>
                </div>

                <button type="submit" className="w-full py-[14px] mt-[8px] bg-primary text-white text-[16px] font-semibold rounded-full hover:bg-primary/90 transition">Masuk</button>
            </div>

        <p className="text-center text-[12px] text-gray-600 mt-[18px] leading-[1.4]">Dengan melanjutkan, Anda menyetujui<br/>Ketentuan Penggunaan dan Kebijakan Privasi</p>
        </form>

      </div>
    </div>
  );
}

