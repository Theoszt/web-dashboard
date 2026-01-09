import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import disperinaker from "../assets/disperinaker.png";
import { Line, Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  ArcElement,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  ArcElement,
  PointElement,
  Tooltip,
  Legend
);



const fetchKpi = async (key) => {
  const url = `http://localhost:8000/api/kpi/${key}`;


  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Gagal mengambil data ${key}: ${response.status}`);
  }
  const data = await response.json();
  return data.value;  
};

export default function Overview() {
  const [tkiPerTahun, setTkiPerTahun] = useState(null);
  const [resikoProyek, setResikoProyek] = useState(null);
  const [investasiBidang, setInvestasiBidang] = useState(null);
  const [skalaUsaha, setSkalaUsaha] = useState(null);
  const [loadingCharts, setLoadingCharts] = useState(true);

  // Fungsi fetch yang sama, tanpa filter (karena Overview tidak punya filter)
  const fetchChart = async (chartKey) => {
    const res = await fetch(`http://localhost:8000/api/chart?chart=${chartKey}`);
    if (!res.ok) throw new Error(`Gagal fetch ${chartKey}`);
    return res.json(); 
  };

  useEffect(() => {
    setLoadingCharts(true);

    Promise.all([
      fetchChart("tki_per_tahun"),
      fetchChart("total_keseluruhan_resiko"),
      fetchChart("total_inevestasi_per_kbli"),
      fetchChart("total_keseluruhan_skala_usaha"),
    ])
      .then(([tki, resiko, investasi, skala]) => {
        setTkiPerTahun(tki);
        setResikoProyek(resiko);
        setInvestasiBidang(investasi);
        setSkalaUsaha(skala);
      })
      .catch((err) => {
        console.error("Error loading charts:", err);
      
      })
      .finally(() => setLoadingCharts(false));
  }, []);

  const [stats, setStats] = useState([
    { label: "Total TKI", value: "-" },
    { label: "Total Investasi", value: "-" },
    { label: "Proyek Aktif", value: "-" },
    { label: "Resiko Dominan", value: "-", isText: true },
  ]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    // 4 request paralel ke endpoint /kpi/{key}
    Promise.all([
      fetchKpi("total_tki"),
      fetchKpi("total_investasi"),
      fetchKpi("proyek_aktif"),
      fetchKpi("resiko_proyek_dominan"),
    ])
      .then(([tki, investasi, proyek, resiko]) => {
        setStats([
          { label: "Total TKI", value: tki || "0" },
          { label: "Total Investasi", value: investasi || "0" },
          { label: "Proyek Aktif", value: proyek || "0" },
          { label: "Resiko Dominan", value: resiko || "Tidak Ada", isText: true },
        ]);
      })
      .catch((err) => {
        setError(err.message);
        console.error("Error fetching KPI:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const sectors = [
    {
      title: "Skala Usaha",
      link: "/dashboard/skala",
      img: "https://www.mas-software.com/wp-content/uploads/2020/12/Contoh-Perusahaan-Manufaktur-1.jpg",
    },
    {
      title: "Resiko Usaha",
      link: "/dashboard/resiko",
      img: "https://www.assessor.com.au/hubfs/Plant%20Assessor/PA%20Blog/News%20and%20Articles/Blog-Image-RiskMatrix.png",
    },
    {
      title: "Investasi",
      link: "/dashboard/investasi",
      img: "https://d3fy651gv2fhd3.cloudfront.net/charts/indonesia-foreign-direct-investment-yoy.png?s=idnfdiy&v=202510170258V20230410&h=400&w=640&lbl=0&ismobile=1",
    },
    {
      title: "Tenaga Kerja",
      link: "/dashboard/tki",
      img: "https://pasardana.id/media/17169/industri-manufaktur-serap-17-juta-tenaga-kerja.jpg?crop=0,0,0.083191850594227471,0&cropmode=percentage&width=675&height=380&rnd=132532007280000000",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#222]">
      {/* ================= HEADER ================= */}
      <header className="text-center pt-10 pb-5 px-5">
        <img
          src={disperinaker}
          alt="DISPERINAKER Surabaya"
          className="mx-auto w-[320px] -mb-20 -mt-20"
        />

<grok-card data-id="82e2da" data-type="image_card"  data-arg-size="LARGE" ></grok-card>

        <h1 className="text-[32px] font-semibold mt-20">
          Executive Dashboard
        </h1>
        <h2 className="text-[#2a9db5] font-semibold mt-1 text-xl">
          Perindustrian & Tenaga Kerja
        </h2>
        <p className="mt-2 text-sm text-[#555]">
          Melihat kondisi perindustrian dan tenaga kerja <br />
          <b>Kota Surabaya</b>
        </p>
      </header>

      {/* ================= KPI ================= */}
      <section className="px-6 py-8">
        {loading && <p className="text-center text-[#555] mb-6">Memuat data KPI...</p>}
        {error && <p className="text-center text-red-500 mb-6">Error: {error}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-center">
          {stats.map((item, i) => (
            <div
              key={i}
              className="border border-[#eee] rounded-[14px] p-5 hover:shadow-lg transition-shadow"
            >
              <h3 className="text-sm text-[#555]">{item.label}</h3>
              <span
                className={`block mt-2 text-[32px] font-bold ${
                  item.isText ? "text-[#222]" : "text-[#2a9db5]"
                }`}
              >
                {loading ? "..." : item.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ================= CHARTS (Placeholder) ================= */}
      <section className="px-6 py-8">
        {loadingCharts && <p className="text-center py-12 text-lg text-gray-600">Memuat chart...</p>}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-md border border-gray-100 p-6 h-96">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Tren Tenaga Kerja Indonesia (TKI) Per Tahun</h3>
            {tkiPerTahun ? (
              <Line
                data={{
                  ...tkiPerTahun,
                  datasets: tkiPerTahun.datasets.map((dataset, i) => ({
                    ...dataset,
                    borderColor: "#2a9db5",          
                    backgroundColor: "rgba(42, 157, 181, 0.1)",
                    borderWidth: 4,
                    pointBackgroundColor: "#2a9db5",
                    pointBorderColor: "#fff",
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    tension: 0,                    
                  })),
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: "top" },
                    tooltip: { backgroundColor: "rgba(0,0,0,0.8)" },
                  },
                  scales: {
                    y: { beginAtZero: true },
                  },
                }}
              />
            ) : (
              <p className="text-center text-gray-500 mt-20">Loading...</p>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 h-96">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Distribusi Tingkat Resiko Proyek</h3>
            {resikoProyek ? (
              <Pie
                data={{
                  ...resikoProyek,
                  datasets: resikoProyek.datasets.map(dataset => ({
                    ...dataset,
                    backgroundColor: [
                      "#10b981",  
                      "#f59e0b",  
                      "#ef4444",  
                      "#8b5cf6",  
                    ],
                    borderColor: "#fff",
                    borderWidth: 3,
                  })),
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: "right" },
                  },
                }}
              />
            ) : (
              <p className="text-center text-gray-500 mt-20">Loading...</p>
            )}
          </div>
        </div>

       
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 h-96">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Distribusi Skala Usaha</h3>
            {skalaUsaha ? (
              <Bar
                data={{
                  ...skalaUsaha,
                  datasets: skalaUsaha.datasets.map(dataset => ({
                    ...dataset,
                    backgroundColor: [
                      "#60a5fa",  
                      "#34d399",
                      "#fbbf24",  
                      "#f87171",  
                    ],
                    borderColor: "#fff",
                    borderWidth: 2,
                    borderRadius: 6,
                  })),
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { beginAtZero: true },
                  },
                }}
              />
            ) : (
              <p className="text-center text-gray-500 mt-20">Loading...</p>
            )}
          </div>

        
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 h-96">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Investasi per Bidang Usaha (KBLI)</h3>
            {investasiBidang ? (
              <Bar
                data={{
                  ...investasiBidang,
                  datasets: investasiBidang.datasets.map(dataset => ({
                    ...dataset,
                    backgroundColor: "rgba(42, 157, 181, 0.8)",
                    borderColor: "#2a9db5",
                    borderWidth: 1,
                    borderRadius: 8,
                    barThickness: 30,
                  })),
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  indexAxis: "y", 
                  plugins: { legend: { display: false } },
                  scales: {
                    x: { beginAtZero: true },
                  },
                }}
              />
            ) : (
              <p className="text-center text-gray-500 mt-20">Loading...</p>
            )}
          </div>
        </div>
      </section>



      {/* ================= SEKTOR ================= */}
      <section className="px-6 py-12">
        <h2 className="text-center text-2xl font-semibold mb-8">
          Lihat Lebih Detail Per{" "}
          <span className="text-[#2a9db5]">Sektor</span>?
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {sectors.map((item, i) => (
            <div
              key={i}
              className="rounded-[14px] shadow-lg overflow-hidden bg-white hover:shadow-2xl transition-shadow"
            >
              <img
                src={item.img}
                alt={item.title}
                className="w-full h-[150px] object-cover"
              />

          <grok-card data-id="b98507" data-type="image_card"  data-arg-size="LARGE" ></grok-card>



          <grok-card data-id="c1bd2d" data-type="image_card"  data-arg-size="LARGE" ></grok-card>



          <grok-card data-id="f12534" data-type="image_card"  data-arg-size="LARGE" ></grok-card>



          <grok-card data-id="d0c39c" data-type="image_card"  data-arg-size="LARGE" ></grok-card>

              <div className="p-4">
                <h4 className="font-semibold mb-1">{item.title}</h4>
                <p className="text-sm text-[#555]">
                  Ringkasan data {item.title.toLowerCase()}.
                </p>
                <Link
                  to={item.link}
                  className="inline-block mt-3 text-sm font-semibold text-[#2a9db5] hover:underline"
                >
                  Lihat detail →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-[#eee] px-6 py-10 text-sm bg-gray-50">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <h4 className="font-semibold mb-2">Industri +</h4>
            <p className="text-[#555]">
              Dashboard monitoring perindustrian dan tenaga kerja Kota Surabaya.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Features</h4>
            <p className="text-[#555]">Dashboard<br />Visualisasi Data</p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Learn more</h4>
            <p className="text-[#555]">Dokumentasi<br />Analisis Data</p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Support</h4>
            <p className="text-[#555]">Kontak<br />Bantuan Teknis</p>
          </div>
        </div>
        <div className="text-center mt-8 text-[#777]">
          © 2025 Dinas Perindustrian dan Tenaga Kerja Kota Surabaya
        </div>
      </footer>
    </div>
  );
}