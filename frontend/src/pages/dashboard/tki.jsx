import { useEffect, useState } from "react";
import { Bar, Line, Pie } from "react-chartjs-2";
import ChartDataLabels from "chartjs-plugin-datalabels";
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
  Title
} from "chart.js";
import disperinaker from "../../assets/disperinaker.png";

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
  ChartDataLabels
);

export default function DashboardTKI() {
  const [kecamatan, setKecamatan] = useState("");
  const [tahun, setTahun] = useState("");
  const [skala, setSkala] = useState("");
  const [loading, setLoading] = useState(false);

  // =====================
  // STATE CHART (8)
  // =====================
  const [tkiTahun, setTkiTahun] = useState(null);
  const [tkiSektor, setTkiSektor] = useState(null);
  const [tkiJenisPerusahaan, setTkiJenisPerusahaan] = useState(null);
  const [tkiResiko, setTkiResiko] = useState(null);
  const [tkiSkalaUsaha, setTkiSkalaUsaha] = useState(null);
  const [tkiKbli, setTkiKbli] = useState(null);
  const [tkiModal, setTkiModal] = useState(null);
  const [tkiKecamatan, setTkiKecamatan] = useState(null);
  const COLORS = {
  blue: "#2a9db5",
  green: "#16a34a",
  orange: "#f97316",
  red: "#dc2626",
  purple: "#7c3aed",
  teal: "#14b8a6",
  gray: "#64748b",
  };

  const LINE_COLORS = [COLORS.blue, COLORS.green, COLORS.orange, COLORS.red, COLORS.purple, COLORS.teal];
  const BAR_COLORS = [COLORS.blue, COLORS.green, COLORS.orange, COLORS.teal, COLORS.purple, COLORS.red, COLORS.gray];
  const PIE_COLORS = [COLORS.blue, COLORS.orange];
  // =====================
  // FETCH FUNCTION
  // =====================
  const fetchChart = async (chartKey) => {
    const params = new URLSearchParams({ chart: chartKey });
    if (kecamatan) params.append("kecamatan", kecamatan);
    if (tahun) params.append("tahun", tahun);
    if (skala)params.append("skala", skala);

    const res = await fetch(
      `http://localhost:8000/api/chart?${params.toString()}`
    );
    return res.json();
  };

  // =====================
  // USE EFFECT
  // =====================
  useEffect(() => {
    setLoading(true);

    Promise.all([
      fetchChart("tki_per_tahun"),
      fetchChart("top_tki_per_sektor"),
      fetchChart("top_tki_jenis_perusahaan"),
      fetchChart("tki_per_resiko_proyek"),
      fetchChart("tki_per_skala_usaha"),
      fetchChart("top_jenis_kbli_by_tki"),
      fetchChart("perbandingan_tki_modal"),
      fetchChart("top_5_tki_kecamatan"),
    ])
      .then(
        ([
          tahunRes,
          sektorRes,
          jenisPerusahaanRes,
          resikoRes,
          skalaRes,
          kbliRes,
          modalRes,
          kecamatanRes,
        ]) => {
          setTkiTahun(tahunRes);
          setTkiSektor(sektorRes);
          setTkiJenisPerusahaan(jenisPerusahaanRes);
          setTkiResiko(resikoRes);
          setTkiSkalaUsaha(skalaRes);
          setTkiKbli(kbliRes);
          setTkiModal(modalRes);
          setTkiKecamatan(kecamatanRes);
        }
      )
      .finally(() => setLoading(false));
  }, [kecamatan, tahun, skala]);

  const Card = ({ title, children }) => (
    <div className="bg-gray-200 p-6 rounded flex flex-col">
      <h3 className="font-semibold mb-4 text-sm">{title}</h3>
      <div className="flex-1">{children}</div>
    </div>
  );

  // =====================
  // RENDER
  // =====================
  return (
  <div className="min-h-screen bg-white p-4">
    <div className="flex justify-center -mt-20">
      <img src={disperinaker} alt="Logo" className="h-[220px]" />
    </div>

    <h2 className="text-2xl font-medium mb-6 text-primary">Tenaga Kerja</h2>

    {/* FILTER */}
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8 mr-28">
      {/* ... filter sama seperti sebelumnya ... */}
      <select value={kecamatan} onChange={(e) => setKecamatan(e.target.value)} className="border border-primary rounded px-4 py-2">
        <option value="">Semua Kecamatan</option>
        <option value="WONOKROMO">Wonokromo</option>
        <option value="RUNGKUT">Rungkut</option>
        <option value="SUKOLILO">Sukolilo</option>
      </select>
      <select value={tahun} onChange={(e) => setTahun(e.target.value)} className="border border-primary rounded px-4 py-2">
        <option value="">Semua Tahun</option>
        <option value="2023">2023</option>
        <option value="2024">2024</option>
      </select>
      <select value={skala} onChange={(e) => setSkala(e.target.value)} className="border border-primary rounded px-4 py-2">
        <option value="">Semua Skala Usaha</option>
        <option value="Mikro">Mikro</option>
        <option value="Kecil">Kecil</option>
        <option value="Menengah">Menengah</option>
        <option value="Besar">Besar</option>
      </select>
    </div>


      {/* ================= ROW 1 (Tetap sama: 2 kolom) ================= */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">TKI per Tahun</h3>
          <div className="w-full h-48 md:h-64">
            {!loading && tkiTahun && (
              <Line
                data={{
                  ...tkiTahun,
                  datasets: tkiTahun.datasets.map((dataset, index) => ({
                    ...dataset,
                    borderColor: LINE_COLORS[index % LINE_COLORS.length],
                    backgroundColor: "rgba(0,0,0,0)",
                    pointBackgroundColor: LINE_COLORS[index % LINE_COLORS.length],
                    pointBorderColor: "#fff",
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    tension: 0.4,
                  })),
                }}
                options={{
                  maintainAspectRatio: false,
                  responsive: true,
                  plugins: {
                    legend: { position: "top" },
                    datalabels: { display: false }, // Line chart: label mengganggu
                  },
                  scales: {
                    y: { beginAtZero: true },
                  },
                }}
              />
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Top 5 Kecamatan Pengirim TKI</h3>
          <div className="w-full h-48 md:h-64">
            {!loading && tkiKecamatan && (
              <Bar
                data={{
                  ...tkiKecamatan,
                  datasets: tkiKecamatan.datasets.map(ds => ({
                    ...ds,
                    backgroundColor: BAR_COLORS.slice(0, ds.data.length),
                  })),
                }}
                options={{
                  maintainAspectRatio: false,
                  responsive: true,
                  plugins: {
                    datalabels: {
                      anchor: "end",
                      align: "top",
                      color: "#333",
                      font: { weight: "bold", size: 12 },
                    },
                  },
                  scales: {
                    y: { beginAtZero: true },
                  },
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* ROW 2 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="md:col-span-3 bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">TKI per Sektor</h3>
          <div className="w-full h-64">
            {!loading && tkiSektor && (
              <Bar
                data={{
                  ...tkiSektor,
                  datasets: tkiSektor.datasets.map(ds => ({
                    ...ds,
                    backgroundColor: BAR_COLORS.slice(0, ds.data.length),
                  })),
                }}
                options={{
                  maintainAspectRatio: false,
                  responsive: true,
                  plugins: {
                    datalabels: {
                      anchor: "end",
                      align: "top",
                      color: "#333",
                      font: { weight: "bold", size: 13 },
                    },
                  },
                  scales: {
                    y: { beginAtZero: true },
                  },
                }}
              />
            )}
          </div>
        </div>

        <div className="md:col-span-1 bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">PMA vs PMDN (TKI)</h3>
          <div className="w-full h-64">
            {!loading && tkiModal && (
              <Pie
                data={{
                  ...tkiModal,
                  datasets: tkiModal.datasets.map(ds => ({
                    ...ds,
                    backgroundColor: PIE_COLORS,
                    borderWidth: 4,
                    borderColor: "#fff",
                  })),
                }}
                options={{
                  maintainAspectRatio: false,
                  responsive: true,
                  plugins: {
                    legend: { position: "bottom" },
                    datalabels: {
                      color: "white",
                      font: { weight: "bold", size: 15 },
                      formatter: (value, ctx) => {
                        const sum = ctx.dataset.data.reduce((a, b) => a + b, 0);
                        const percentage = ((value / sum) * 100).toFixed(1) + "%";
                        return `${value}\n(${percentage})`;
                      },
                    },
                  },
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* ROW 3 - Horizontal Full */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="md:col-span-3 bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">TKI per Jenis Perusahaan</h3>
          <div className="w-full h-96 md:h-[600px]">
            {!loading && tkiJenisPerusahaan && (
              <Bar
                data={{
                  ...tkiJenisPerusahaan,
                  datasets: tkiJenisPerusahaan.datasets.map(ds => ({
                    ...ds,
                    backgroundColor: BAR_COLORS.slice(0, ds.data.length),
                  })),
                }}
                options={{
                  maintainAspectRatio: false,
                  responsive: true,
                  indexAxis: "y",
                  plugins: {
                    datalabels: {
                      anchor: "end",
                      align: "end",
                      color: "#333",
                      font: { weight: "bold", size: 13 },
                    },
                  },
                  scales: {
                    x: { beginAtZero: true },
                  },
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* ROW 4 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">TKI per Skala Usaha</h3>
          <div className="w-full h-64">
            {!loading && tkiSkalaUsaha && (
              <Bar
                data={{
                  ...tkiSkalaUsaha,
                  datasets: tkiSkalaUsaha.datasets.map(ds => ({
                    ...ds,
                    backgroundColor: BAR_COLORS.slice(0, ds.data.length),
                  })),
                }}
                options={{
                  maintainAspectRatio: false,
                  responsive: true,
                  plugins: {
                    datalabels: {
                      anchor: "end",
                      align: "top",
                      color: "#333",
                      font: { weight: "bold", size: 13 },
                    },
                  },
                  scales: {
                    y: { beginAtZero: true },
                  },
                }}
              />
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">TKI per Resiko Proyek</h3>
          <div className="w-full h-64">
            {!loading && tkiResiko && (
              <Bar
                data={{
                  ...tkiResiko,
                  datasets: tkiResiko.datasets.map(ds => ({
                    ...ds,
                    backgroundColor: BAR_COLORS.slice(0, ds.data.length),
                  })),
                }}
                options={{
                  maintainAspectRatio: false,
                  responsive: true,
                  plugins: {
                    datalabels: {
                      anchor: "end",
                      align: "top",
                      color: "#333",
                      font: { weight: "bold", size: 13 },
                    },
                  },
                  scales: {
                    y: { beginAtZero: true },
                  },
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* ROW 5 - Horizontal Full */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-3 bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Top KBLI Berdasarkan TKI</h3>
          <div className="w-full h-96 md:h-[600px]">
            {!loading && tkiKbli && (
              <Bar
                data={{
                  ...tkiKbli,
                  datasets: tkiKbli.datasets.map(ds => ({
                    ...ds,
                    backgroundColor: BAR_COLORS.slice(0, ds.data.length),
                  })),
                }}
                options={{
                  maintainAspectRatio: false,
                  responsive: true,
                  indexAxis: "y",
                  plugins: {
                    datalabels: {
                      anchor: "end",
                      align: "end",
                      color: "#333",
                      font: { weight: "bold", size: 13 },
                    },
                  },
                  scales: {
                    x: { beginAtZero: true },
                  },
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
