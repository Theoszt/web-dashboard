import { useEffect, useState } from "react";
import { Bar, Line } from "react-chartjs-2";
import ChartDataLabels from "chartjs-plugin-datalabels";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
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
  Tooltip,
  Legend,
  Filler,
  Title,
  ChartDataLabels
);

export default function DashboardKbli() {
  const [kecamatan, setKecamatan] = useState("");
  const [loading, setLoading] = useState(false);

  // STATE CHART (4)
  const [kbliPerTahun, setKbliPerTahun] = useState(null);
  const [perusahaanKbliTerbanyak, setPerusahaanKbliTerbanyak] = useState(null);
  const [investasiPerKbli, setInvestasiPerKbli] = useState(null);
  const [jenisKbliTerbanyak, setJenisKbliTerbanyak] = useState(null);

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

  const fetchChart = async (chartKey) => {
    const params = new URLSearchParams({ chart: chartKey });
    if (kecamatan) params.append("kecamatan", kecamatan);

    const res = await fetch(
      `http://localhost:8000/api/chart?${params.toString()}`
    );
    return res.json();
  };

  useEffect(() => {
    setLoading(true);

    Promise.all([
      fetchChart("top_5_kbli_per_tahun"),
      fetchChart("top_perusahaan_kbli_terbanyak"),
      fetchChart("total_inevestasi_per_kbli"),
      fetchChart("jenis_kbli_terbanyak"),
    ])
      .then(
        ([
          kbliTahunRes,
          perusahaanRes,
          investasiRes,
          jenisKbliRes,
        ]) => {
          setKbliPerTahun(kbliTahunRes);
          setPerusahaanKbliTerbanyak(perusahaanRes);
          setInvestasiPerKbli(investasiRes);
          setJenisKbliTerbanyak(jenisKbliRes);
        }
      )
      .finally(() => setLoading(false));
  }, [kecamatan]);

  // RENDER
  return (
    <div className="min-h-screen bg-white p-4">
      <div className="flex justify-center -mt-20">
        <img src={disperinaker} alt="Logo" className="h-[220px]" />
      </div>

      <h2 className="text-2xl font-medium mb-6 text-primary">Judul Kbli</h2>

      {/* FILTER */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8 mr-28">
        {/* ... filter sama seperti sebelumnya ... */}
        <select value={kecamatan} onChange={(e) => setKecamatan(e.target.value)} className="border border-primary rounded px-4 py-2">
          <option value="">Semua Kecamatan</option>
          <option value="WONOKROMO">Wonokromo</option>
          <option value="RUNGKUT">Rungkut</option>
          <option value="SUKOLILO">Sukolilo</option>
        </select>
      </div>

      {/* ROW 1: Full width - Top 5 KBLI per Tahun (Line Chart) */}
      <div className="grid grid-cols-1 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Top 5 KBLI per Tahun</h3>
          <div className="w-full h-96">
            {!loading && kbliPerTahun && (
              <Line
                data={{
                  ...kbliPerTahun,
                  datasets: kbliPerTahun.datasets.map((ds, index) => ({
                    ...ds,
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
                    datalabels: { display: false },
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

      {/* ROW 2: 2 charts, each 1/2 width */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Perusahaan dengan KBLI Terbanyak</h3>
          <div className="w-full h-64">
            {!loading && perusahaanKbliTerbanyak && (
              <Bar
                data={{
                  ...perusahaanKbliTerbanyak,
                  datasets: perusahaanKbliTerbanyak.datasets.map(ds => ({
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
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Total Investasi per KBLI</h3>
          <div className="w-full h-64">
            {!loading && investasiPerKbli && (
              <Bar
                data={{
                  ...investasiPerKbli,
                  datasets: investasiPerKbli.datasets.map(ds => ({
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

      {/* ROW 3: Full width - Jenis KBLI Terbanyak (Horizontal Bar) */}
      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Jenis KBLI Terbanyak</h3>
          <div className="w-full h-96 md:h-[600px]">
            {!loading && jenisKbliTerbanyak && (
              <Bar
                data={{
                  ...jenisKbliTerbanyak,
                  datasets: jenisKbliTerbanyak.datasets.map(ds => ({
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