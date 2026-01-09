import React, { useEffect, useState } from "react";
import { Bar, Line } from "react-chartjs-2";
import { Treemap, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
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

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler);

export default function SkalaUsaha() {
  const [kecamatan, setKecamatan] = useState("");
  const [tahun, setTahun] = useState("");
  const [skalaUsaha, setSkalaUsaha] = useState("");
  const [loading, setLoading] = useState(false);

  const [chartTrendTahun, setChartTrendTahun] = useState(null);
  const [chartLuasTanah, setChartLuasTanah] = useState(null);
  const [chartModalSkala, setChartModalSkala] = useState(null);
  const [chartTopSektor, setChartTopSektor] = useState(null);
  const [chartTopKbliTreemap, setChartTopKbliTreemap] = useState(null);
  const [chartTotalKeseluruhan, setChartTotalKeseluruhan] = useState(null);

  const LINE_COLORS = ["#2a9db5", "#16a34a", "#f97316", "#dc2626", "#7c3aed", "#14b8a6"];

  const fetchChart = async (chartKey, extraParams = {}) => {
    const params = new URLSearchParams({ chart: chartKey, ...extraParams });
    if (kecamatan) params.append("kecamatan", kecamatan);
    if (tahun) params.append("tahun", tahun);
    if (skalaUsaha) params.append("skala_usaha", skalaUsaha);

    const res = await fetch(`http://localhost:8000/api/chart?${params.toString()}`);
    return res.json();
  };

  useEffect(() => {
    setLoading(true);
    const skalaParam = skalaUsaha ? { skala_usaha: skalaUsaha } : {};

    Promise.all([
      fetchChart("trend_per_tahun_skala_usaha"),
      fetchChart("luas_tanah_skala_usaha"),
      fetchChart("penanaman_modal_per_skala"),
      fetchChart("top_5_sektor_by_skala", skalaParam),
      fetchChart("top_5_kbli_by_skala", skalaParam),
      fetchChart("total_keseluruhan_skala_usaha", skalaParam),
    ])
      .then(([trend, luas, modal, sektor, kbli, total]) => {
        setChartTrendTahun(trend);
        setChartLuasTanah(luas);
        setChartModalSkala(modal);
        setChartTopSektor(sektor);
        setChartTopKbliTreemap(kbli);
        setChartTotalKeseluruhan(total);
      })
      .catch((err) => console.error("Gagal fetch data:", err))
      .finally(() => setLoading(false));
  }, [kecamatan, tahun, skalaUsaha]);

  const Skeleton = () => (
    <div className="bg-gray-300 animate-pulse rounded w-full h-full" />
  );

  const prepareTreemapData = (rawData) => {
    if (!rawData || !rawData.labels || rawData.labels.length === 0) return [];
    const groups = {};
    const skalaOrder = ["Mikro", "Kecil", "Menengah", "Besar"];

    rawData.datasets.forEach((dataset, i) => {
      const skala = dataset.label;
      const colorIdx = skalaOrder.indexOf(skala);
      const color = LINE_COLORS[colorIdx >= 0 ? colorIdx : i % LINE_COLORS.length];

      if (!groups[skala]) groups[skala] = { name: skala, children: [], fill: color };

      rawData.labels.forEach((label, j) => {
        const value = dataset.data[j];
        if (value > 0) {
          groups[skala].children.push({ name: label, size: value, fill: color });
        }
      });
    });

    return Object.values(groups);
  };

  const treemapData = prepareTreemapData(chartTopKbliTreemap);

  const applyColors = (data) => {
    if (!data?.datasets) return data;
    return {
      ...data,
      datasets: data.datasets.map((ds, i) => ({
        ...ds,
        backgroundColor: LINE_COLORS[i % LINE_COLORS.length] + "CC",
        borderColor: LINE_COLORS[i % LINE_COLORS.length],
        borderWidth: 2,
      })),
    };
  };

  return (
    <div className="min-h-screen bg-white p-4">
      <div className="flex justify-center -mt-20">
        <img src={disperinaker} alt="Logo" className="h-[220px]" />
      </div>

      <h2 className="text-2xl font-medium mb-6 text-primary">Skala Usaha</h2>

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
        <select value={skalaUsaha} onChange={(e) => setSkalaUsaha(e.target.value)} className="border border-primary rounded px-4 py-2">
          <option value="">Semua Skala Usaha</option>
          <option value="Mikro">Mikro</option>
          <option value="Kecil">Kecil</option>
          <option value="Menengah">Menengah</option>
          <option value="Besar">Besar</option>
        </select>
      </div>

      {/* ROW 1: Trend + Total Keseluruhan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-gray-200 p-8 rounded">
          <h3 className="font-semibold mb-4 text-lg">Trend Jumlah Proyek per Tahun</h3>
          <div className="h-80">
            {loading ? <Skeleton /> : chartTrendTahun && (
              <Line
                data={{
                  ...chartTrendTahun,
                  datasets: chartTrendTahun.datasets.map((ds, i) => ({
                    ...ds,
                    borderColor: LINE_COLORS[i % LINE_COLORS.length],
                    backgroundColor: LINE_COLORS[i % LINE_COLORS.length] + "33",
                    fill: true,
                    tension: 0.4,
                  })),
                }}
                options={{ responsive: true, maintainAspectRatio: false }}
              />
            )}
          </div>
        </div>

        <div className="bg-gray-200 p-8 rounded">
          <h3 className="font-semibold mb-4 text-lg">Ringkasan Total per Skala Usaha</h3>
          <div className="h-80">
            {loading ? <Skeleton /> : chartTotalKeseluruhan ? (
              <Bar data={applyColors(chartTotalKeseluruhan)} options={{ indexAxis: "y", responsive: true, maintainAspectRatio: false }} />
            ) : <div className="h-full flex items-center justify-center text-gray-500">Tidak ada data</div>}
          </div>
        </div>
      </div>

      {/* ROW 2: Luas Tanah + PMA/PMDN */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-gray-200 p-8 rounded">
          <h3 className="font-semibold mb-4 text-lg">Total Luas Tanah per Skala Usaha</h3>
          <div className="h-80">
            {loading ? <Skeleton /> : chartLuasTanah && <Bar data={applyColors(chartLuasTanah)} options={{ responsive: true, maintainAspectRatio: false }} />}
          </div>
        </div>

        <div className="bg-gray-200 p-8 rounded">
          <h3 className="font-semibold mb-4 text-lg">PMA vs PMDN per Skala Usaha</h3>
          <div className="h-80">
            {loading ? <Skeleton /> : chartModalSkala && <Bar data={applyColors(chartModalSkala)} options={{ responsive: true, maintainAspectRatio: false }} />}
          </div>
        </div>
      </div>

      {/* ROW 3: Top 5 Sektor - full width */}
      <div className="mb-8">
        <div className="bg-gray-200 p-8 rounded">
          <h3 className="font-semibold mb-4 text-lg">Top 5 Sektor per Skala Usaha</h3>
          <div className="h-96">
            {loading ? <Skeleton /> : chartTopSektor ? (
              <Bar data={applyColors(chartTopSektor)} options={{ responsive: true, maintainAspectRatio: false }} />
            ) : <div className="h-full flex items-center justify-center text-gray-500">Tidak ada data</div>}
          </div>
        </div>
      </div>

      {/* TREEMAP - tinggi pasti, full width */}
      <div className="mb-8">
        <div className="bg-gray-200 p-8 rounded">
          <h3 className="font-semibold mb-4 text-lg">Top 5 KBLI per Skala Usaha (Treemap)</h3>
          <div className="h-[520px]">  {/* Tinggi tetap, bukan 100% */}
            {loading ? <Skeleton /> : treemapData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <Treemap
                  data={treemapData}
                  dataKey="size"
                  stroke="#fff"
                  content={(props) => {
                    const { depth, x, y, width, height, name, fill } = props;
                    if (depth === 0) return null;
                    return (
                      <g>
                        <rect x={x} y={y} width={width} height={height} fill={fill || "#2a9db5"} stroke="#fff" strokeWidth={3} opacity={depth === 1 ? 0.95 : 0.8} />
                        {width > 80 && height > 50 && (
                          <text x={x + width / 2} y={y + height / 2} textAnchor="middle" dominantBaseline="middle" fontSize={14} fill="#fff" fontWeight="bold">
                            {name}
                          </text>
                        )}
                      </g>
                    );
                  }}
                >
                  <RechartsTooltip formatter={(v) => `Jumlah Proyek: ${v}`} labelFormatter={(l) => `KBLI: ${l}`} />
                </Treemap>
              </ResponsiveContainer>
            ) : <div className="h-full flex items-center justify-center text-gray-500 text-lg">Tidak ada data</div>}
          </div>
        </div>
      </div>
    </div>
  );
}