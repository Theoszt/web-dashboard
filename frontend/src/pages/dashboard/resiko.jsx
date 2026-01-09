import { useEffect, useState } from "react";
import { Bar, Line, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
  Title,
} from "chart.js";
import datalabelsPlugin from "chartjs-plugin-datalabels";
import disperinaker from "../../assets/disperinaker.png";

// Register semua komponen + plugin datalabels
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
  Title,
  datalabelsPlugin
);

const COLORS = [
  "#2a9db5",
  "#16a34a",
  "#f97316",
  "#dc2626",
  "#7c3aed",
  "#14b8a6",
  "#64748b",
];

const PIE_COLORS = ["#2a9db5","#dc2626", "#f97316", "#16a34a"]; // Merah, Orange, Hijau untuk risiko

export default function DashboardResiko() {
  const [kecamatan, setKecamatan] = useState("");
  const [loading, setLoading] = useState(false);

  const [resikoTahun, setResikoTahun] = useState(null);
  const [totalResiko, setTotalResiko] = useState(null);
  const [avgInvestasi, setAvgInvestasi] = useState(null);
  const [jenisPerusahaan, setJenisPerusahaan] = useState(null);
  const [skalaUsaha, setSkalaUsaha] = useState(null);
  const [kbli, setKbli] = useState(null);
  const [kecamatanResiko, setKecamatanResiko] = useState(null);
  // sektorPembina dihapus karena chart-nya dihapus

  const fetchChart = async (key) => {
    const params = new URLSearchParams({ chart: key });
    if (kecamatan) params.append("kecamatan", kecamatan);
    const res = await fetch(`http://localhost:8000/api/chart?${params.toString()}`);
    const data = await res.json();
    console.log(`Fetched data for ${key}:`, data);
    return data;
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetchChart("resiko_per_tahun"),
      fetchChart("total_keseluruhan_resiko"),
      fetchChart("rata_rata_investasi_per_resiko"),
      fetchChart("top_jenis_perusahaan_by_resiko"),
      fetchChart("resiko_by_skala_usaha"),
      fetchChart("resiko_by_kbli"),
      fetchChart("top_5_kecamatan_by_resiko"),
      // "sektor_pembina_by_resiko" dihapus dari fetch
    ]).then(([tahun, total, avg, jenis, skala, kbliRes, kec]) => {
      setResikoTahun(tahun);
      setTotalResiko(total);
      setAvgInvestasi(avg);
      setJenisPerusahaan(jenis);
      setSkalaUsaha(skala);
      setKbli(kbliRes);
      setKecamatanResiko(kec);
    }).finally(() => setLoading(false));
  }, [kecamatan]);

  return (
  <div className="min-h-screen bg-white p-4">
    <div className="flex justify-center -mt-20">
      <img src={disperinaker} alt="Logo" className="h-[220px]" />
    </div>

    <h2 className="text-2xl font-medium mb-6 text-primary">Resiko Usaha </h2>

    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8 mr-28">
   
      <select value={kecamatan} onChange={(e) => setKecamatan(e.target.value)} className="border border-primary rounded px-4 py-2">
        <option value="">Semua Kecamatan</option>
        <option value="WONOKROMO">Wonokromo</option>
        <option value="RUNGKUT">Rungkut</option>
        <option value="SUKOLILO">Sukolilo</option>
      </select>
    </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Risiko Proyek per Tahun</h3>
          <div className="w-full h-64">
            {!loading && resikoTahun && (
              <Line
                data={{
                  ...resikoTahun,
                  datasets: resikoTahun.datasets.map((ds, i) => ({
                    ...ds,
                    borderColor: COLORS[i % COLORS.length],
                    backgroundColor: "transparent",
                    pointBackgroundColor: COLORS[i % COLORS.length],
                    pointBorderColor: "#fff",
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    tension: 0.4,
                  })),
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { datalabels: { display: false } },
                  scales: { y: { beginAtZero: true } },
                }}
              />
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Top 5 Kecamatan by Risiko</h3>
          <div className="w-full h-64">
            {!loading && kecamatanResiko && (
              <Bar
                data={{
                  ...kecamatanResiko,
                  datasets: kecamatanResiko.datasets.map(ds => ({
                    ...ds,
                    backgroundColor: COLORS.slice(0, ds.data.length),
                  })),
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    datalabels: { anchor: "end", align: "top", font: { weight: "bold" } },
                  },
                  scales: { y: { beginAtZero: true } },
                }}
              />
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="md:col-span-3 bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Total Proyek per Tingkat Risiko</h3>
          <div className="w-full h-64">
            {!loading && totalResiko && (
              <Bar
                data={{
                  ...totalResiko,
                  datasets: totalResiko.datasets.map(ds => ({
                    ...ds,
                    backgroundColor: PIE_COLORS,
                  })),
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    datalabels: { anchor: "end", align: "top", font: { weight: "bold", size: 14 } },
                  },
                  scales: { y: { beginAtZero: true } },
                }}
              />
            )}
          </div>
        </div>

        <div className="md:col-span-1 bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Rata-rata Investasi per Risiko</h3>
          <div className="w-full h-64">
            {!loading && avgInvestasi && (
              <Pie
                data={{
                  ...avgInvestasi,
                  datasets: avgInvestasi.datasets.map(ds => ({
                    ...ds,
                    backgroundColor: PIE_COLORS,
                    borderColor: "#fff",
                    borderWidth: 3,
                  })),
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: "bottom" },
                    datalabels: {
                      color: "white",
                      font: { weight: "bold", size: 11 },
                      formatter: (value, ctx) => {
                        const sum = ctx.dataset.data.reduce((a, b) => a + b, 0);
                        const percentage = ((value / sum) * 100).toFixed(1) + "%";
                        return `${percentage})`;
                      },
                    },
                  },
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* ================= ROW 3 - Full Horizontal ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="md:col-span-3 bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Jenis Perusahaan berdasarkan Risiko</h3>
          <div className="w-full h-96 md:h-[500px]">
            {!loading && jenisPerusahaan && (
              <Bar
                data={{
                  ...jenisPerusahaan,
                  datasets: jenisPerusahaan.datasets.map(ds => ({
                    ...ds,
                    backgroundColor: COLORS.slice(0, ds.data.length),
                  })),
                }}
                options={{
                  indexAxis: "y",
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    datalabels: { anchor: "end", align: "end", font: { weight: "bold" } },
                  },
                  scales: { x: { beginAtZero: true } },
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* ================= ROW BARU: Risiko by Skala Usaha - Full Horizontal ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="md:col-span-3 bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Risiko Proyek by Skala Usaha</h3>
          <div className="w-full h-96 md:h-[500px]">
            {!loading && skalaUsaha && (
              <Bar
                data={{
                  ...skalaUsaha,
                  datasets: skalaUsaha.datasets.map((ds, i) => ({
                    ...ds,
                    backgroundColor: PIE_COLORS[i % PIE_COLORS.length],
                  })),
                }}
                options={{
                  indexAxis: "y", // Horizontal agar label skala usaha tidak terpotong
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    datalabels: { anchor: "end", align: "end", font: { weight: "bold", size: 13 } },
                  },
                  scales: { x: { beginAtZero: true } },
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* ================= ROW 5 - Full Horizontal ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-3 bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">TOP 5 Risiko Proyek by KBLI</h3>
          <div className="w-full h-96 md:h-[600px]">
            {!loading && kbli && (
              <Bar
                data={{
                  ...kbli,
                  datasets: kbli.datasets.map(ds => ({
                    ...ds,
                    backgroundColor: COLORS.slice(0, ds.data.length),
                  })),
                }}
                options={{
                  indexAxis: "y",
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    datalabels: { anchor: "end", align: "end", font: { weight: "bold" } },
                  },
                  scales: { x: { beginAtZero: true } },
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}