import React, { useEffect, useState, useMemo } from "react";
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
  Filler
);

export default function Investasi() {
  const [kecamatan, setKecamatan] = useState("");
  const [tahun, setTahun] = useState("");
  const [loading, setLoading] = useState(true);

  const [chartTahun, setChartTahun] = useState(null);
  const [chartModal, setChartModal] = useState(null);
  const [chartSektor, setChartSektor] = useState(null);
  const [chartKbliTahunan, setChartKbliTahunan] = useState(null);
  const [chartjenisproyek, setChartjenisproyek] = useState(null);
  const [chartTopKecamatan, setChartTopKecamatan] = useState(null);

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
  const BAR_COLORS = [COLORS.blue, COLORS.green, COLORS.orange, COLORS.teal, COLORS.purple, COLORS.red];

  const fetchChart = async (chartKey) => {
    const params = new URLSearchParams({ chart: chartKey });
    if (kecamatan) params.append("kecamatan", kecamatan);
    if (tahun) params.append("tahun", tahun);

    const res = await fetch(`http://localhost:8000/api/chart?${params.toString()}`);
    if (!res.ok) throw new Error(`Failed to fetch ${chartKey}`);
    return res.json();
  };

  useEffect(() => {
    setLoading(true);

    Promise.all([
      fetchChart("investasi_per_tahun"),
      fetchChart("investasi_modal"),
      fetchChart("investasi_sektor"),
      fetchChart("investasi_kbli_tahunan"),
      fetchChart("investasi_jenis_proyek"),
      fetchChart("investasi_topkecamatan"),
    ])
      .then(([tahunRes, modalRes, sektorRes, kbliRes, jenisRes, topKecRes]) => {
        setChartTahun(tahunRes);
        setChartModal(modalRes);
        setChartSektor(sektorRes);
        setChartKbliTahunan(kbliRes);
        setChartjenisproyek(jenisRes);
        setChartTopKecamatan(topKecRes);
      })
      .catch((err) => console.error("Error fetching charts:", err))
      .finally(() => setLoading(false));
  }, [kecamatan, tahun]);

  // Memoized chart data untuk mencegah re-render berulang
  const chartDataTahun = useMemo(() => {
    if (!chartTahun) return null;
    return {
      ...chartTahun,
      datasets: chartTahun.datasets.map((ds) => ({
        ...ds,
        borderColor: COLORS.blue,
        backgroundColor: "rgba(42, 157, 181, 0.2)",
        pointBackgroundColor: COLORS.blue,
        pointRadius: 5,
        tension: 0.4,
        fill: true,
        borderWidth: 4,
      })),
    };
  }, [chartTahun]);

  const chartDataJenisProyek = useMemo(() => {
    if (!chartjenisproyek) return null;
    return {
      ...chartjenisproyek,
      datasets: chartjenisproyek.datasets.map((ds) => ({
        ...ds,
        backgroundColor: BAR_COLORS.map(c => c + "dd"), // opacity 86%
        borderColor: BAR_COLORS,
        borderWidth: 1,
        borderRadius: 8,
        borderSkipped: false,
      })),
    };
  }, [chartjenisproyek]);

  const Skeleton = () => (
    <div className="w-full h-full bg-gray-300 animate-pulse rounded-lg" />
  );

  return (
    <div className="min-h-screen bg-white p-4">
  
      <div className="flex justify-center -mt-20">
        <img src={disperinaker} alt="Logo" className="h-[220px]" />
      </div>

      <h2 className="text-2xl font-medium mb-6 text-primary">Investasi</h2>


      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8 mr-28">

        <select value={kecamatan} onChange={(e) => setKecamatan(e.target.value)} className="border border-primary rounded px-4 py-2">
          <option value="">Semua Kecamatan</option>
          <option value="WONOKROMO">Wonokromo</option>
          <option value="RUNGKUT">Rungkut</option>
          <option value="SUKOLILO">Sukolilo</option>
        </select>
      </div>

      {/* ================= ROW 1 - CHART BESAR ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
        {/* Investasi per Tahun */}
        <div className="bg-gray-200 p-10 rounded-2xl flex flex-col shadow-md">
          <h3 className="font-semibold mb-6 text-lg text-gray-800">
            Investasi per Tahun
          </h3>
          <div className="flex-1 min-h-96 lg:min-h-[500px]">
            {loading ? <Skeleton /> : chartDataTahun && <Line data={chartDataTahun} options={{ responsive: true, maintainAspectRatio: false }} />}
          </div>
        </div>

        {/* Jenis Proyek Investasi Terbanyak */}
        <div className="bg-gray-200 p-10 rounded-2xl flex flex-col shadow-md">
          <h3 className="font-semibold mb-6 text-lg text-gray-800">
            Jenis Proyek Investasi Terbanyak
          </h3>
          <div className="flex-1 min-h-96 lg:min-h-[500px]">
            {loading ? <Skeleton /> : chartDataJenisProyek && <Bar data={chartDataJenisProyek} options={{ responsive: true, maintainAspectRatio: false }} />}
          </div>
        </div>
      </div>

      {/* ================= ROW 2 ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        <div className="bg-gray-200 p-8 rounded-xl flex flex-col">
          <h3 className="font-semibold mb-4 text-sm">Top 5 Sektor Pembina</h3>
          <div className="h-[320px]">
            {loading ? <Skeleton /> : chartSektor && (
              <Line
                data={{
                  ...chartSektor,
                  datasets: chartSektor.datasets.map((ds, i) => ({
                    ...ds,
                    borderColor: LINE_COLORS[i % LINE_COLORS.length],
                    backgroundColor: "transparent",
                    pointBackgroundColor: LINE_COLORS[i % LINE_COLORS.length],
                    pointBorderColor: "#fff",
                    pointRadius: 4,
                    tension: 0.4,
                  })),
                }}
                options={{ responsive: true, maintainAspectRatio: false }}
              />
            )}
          </div>
        </div>

        <div className="bg-gray-200 p-8 rounded-xl">
          <h3 className="font-semibold mb-4 text-sm">Top KBLI Penerima Investasi per Tahun</h3>
          <div className="h-[320px]">
            {loading ? <Skeleton /> : chartKbliTahunan && (
              <Line
                data={{
                  ...chartKbliTahunan,
                  datasets: chartKbliTahunan.datasets.map((ds, i) => ({
                    ...ds,
                    borderColor: LINE_COLORS[i % LINE_COLORS.length],
                    backgroundColor: "transparent",
                    pointBackgroundColor: LINE_COLORS[i % LINE_COLORS.length],
                    pointBorderColor: "#fff",
                    pointRadius: 4,
                    tension: 0.4,
                  })),
                }}
                options={{ responsive: true, maintainAspectRatio: false }}
              />
            )}
          </div>
        </div>
      </div>

      {/* ================= ROW 3 ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-gray-100 p-8 rounded-xl">
          <h3 className="font-semibold mb-4 text-sm">TOP KEC PENERIMA INVESTASI PER TAHUN</h3>
          <div className="h-[320px]">
            {loading ? <Skeleton /> : chartTopKecamatan && (
              <Line
                data={{
                  ...chartTopKecamatan,
                  datasets: chartTopKecamatan.datasets.map((ds, i) => ({
                    ...ds,
                    borderColor: LINE_COLORS[i % LINE_COLORS.length],
                    backgroundColor: "transparent",
                    pointBackgroundColor: LINE_COLORS[i % LINE_COLORS.length],
                    pointBorderColor: "#fff",
                    pointRadius: 4,
                    tension: 0.4,
                  })),
                }}
                options={{ responsive: true, maintainAspectRatio: false }}
              />
            )}
          </div>
        </div>

        <div className="bg-gray-100 p-8 rounded-xl flex flex-col">
          <h3 className="font-semibold mb-4 text-sm">PMA VS PMDN</h3>
          <div className="flex-1 h-[320px] flex items-center justify-center">
            {loading ? <Skeleton /> : chartModal && (
              <Pie
                data={{
                  ...chartModal,
                  datasets: chartModal.datasets.map((ds) => ({
                    ...ds,
                    backgroundColor: [COLORS.blue, COLORS.red],
                    borderColor: "#ffffff",
                    borderWidth: 3,
                  })),
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: "bottom" } },
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}