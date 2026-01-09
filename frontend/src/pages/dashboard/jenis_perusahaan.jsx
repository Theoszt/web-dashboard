import React, { useEffect, useState } from "react";
import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";
import disperinaker from "../../assets/disperinaker.png";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend
);

export default function Dashboardjenisperusahaan() {

  const [kecamatan, setKecamatan] = useState("");
  const [loading, setLoading] = useState(false);
  const [chartTopJenisPerusahaan, setChartTopJenisPerusahaan] = useState(null);
  const [chartPerusahaanPerTahun, setChartPerusahaanPerTahun] = useState(null);
  const [chartTopKecamatan, setChartTopKecamatan] = useState(null);

  const fetchChart = async (chartKey) => {
    const params = new URLSearchParams({ chart: chartKey });
    if (kecamatan) params.append("kecamatan", kecamatan);

    const res = await fetch(
      `http://localhost:8000/api/chart?${params.toString()}`
    );
    return res.json();
  };

  /* =====================
     FETCH DATA
  ===================== */
  useEffect(() => {
    setLoading(true);

    Promise.all([
      fetchChart("top_jenis_perusahaan"),
      fetchChart("total_perusahaan_per_tahun"),
      fetchChart("top_5_kecamatan"),
    ])
      .then(([jenis, trend, kecamatan]) => {
        setChartTopJenisPerusahaan(jenis);
        setChartPerusahaanPerTahun(trend);
        setChartTopKecamatan(kecamatan);
      })
      .catch((err) => console.error("Gagal fetch data:", err))
      .finally(() => setLoading(false));
  }, [kecamatan]);


  const Skeleton = () => (
    <div className="bg-gray-300 animate-pulse rounded w-full h-full" />
  );

  const applyColor = (data, color) => {
    if (!data?.datasets) return data;
    return {
      ...data,
      datasets: data.datasets.map((ds) => ({
        ...ds,
        backgroundColor: color + "CC",
        borderColor: color,
        borderWidth: 2,
      })),
    };
  };


  return (
    <div className="min-h-screen bg-white p-6">
      {/* HEADER */}
      <div className="flex justify-center -mt-16 mb-6">
        <img src={disperinaker} alt="Logo" className="h-[200px]" />
      </div>

      <h2 className="text-2xl font-semibold mb-6 text-primary">
        Dashboard Perusahaan
      </h2>

      {/* FILTER */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 max-w-xl">
        <select
          value={kecamatan}
          onChange={(e) => setKecamatan(e.target.value)}
          className="border border-primary rounded px-4 py-2"
        >
          <option value="">Semua Kecamatan</option>
          <option value="WONOKROMO">Wonokromo</option>
          <option value="RUNGKUT">Rungkut</option>
          <option value="SUKOLILO">Sukolilo</option>
        </select>

      </div>


      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

        <div className="bg-gray-200 p-6 rounded">
          <h3 className="font-semibold mb-4 text-lg">
            Tren Jumlah Perusahaan per Tahun
          </h3>
          <div className="h-80">
            {loading ? (
              <Skeleton />
            ) : (
              chartPerusahaanPerTahun && (
                <Line
                  data={applyColor(chartPerusahaanPerTahun, "#2a9db5")}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                  }}
                />
              )
            )}
          </div>
        </div>

        {/* TOP JENIS */}
        <div className="bg-gray-200 p-6 rounded">
          <h3 className="font-semibold mb-4 text-lg">
            Top 5 Jenis Perusahaan
          </h3>
          <div className="h-80">
            {loading ? (
              <Skeleton />
            ) : (
              chartTopJenisPerusahaan && (
                <Bar
                  data={applyColor(chartTopJenisPerusahaan, "#16a34a")}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                  }}
                />
              )
            )}
          </div>
        </div>
      </div>

      {/* ROW 2 */}
      <div className="bg-gray-200 p-6 rounded">
        <h3 className="font-semibold mb-4 text-lg">
          Top 5 Kecamatan dengan Perusahaan Terbanyak
        </h3>
        <div className="h-96">
          {loading ? (
            <Skeleton />
          ) : (
            chartTopKecamatan && (
              <Bar
                data={applyColor(chartTopKecamatan, "#f97316")}
                options={{
                  indexAxis: "y",
                  responsive: true,
                  maintainAspectRatio: false,
                }}
              />
            )
          )}
        </div>
      </div>
    </div>
  );
}
