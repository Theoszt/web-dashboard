from sqlalchemy import text


def get_chart_data(
    db,
    chart: str,
    kecamatan: str | None = None,
    skala_usaha: str | None = None,
    risiko_usaha: str | None = None,
    tahun: int | None = None,
):

    queries = {

        "investasi_per_tahun": """
            SELECT
                CAST(dt.tahun AS INTEGER) AS label,
                SUM(fp.jumlah_investasi) AS value
            FROM dw.fact_proyek fp

            -- waktu
            JOIN dw.dim_tanggal dt
                ON fp.tanggal_key = dt.tanggal_key

            -- lokasi
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key

            -- skala usaha
            JOIN dw.dim_skala_usaha dsu
                ON fp.skala_usaha_key = dsu.skala_usaha_key

            -- risiko usaha
            JOIN dw.dim_risiko_proyek drp
                ON fp.risiko_proyek_key = drp.risiko_proyek_key

            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
                AND (:skala_usaha IS NULL OR dsu.skala_usaha_nama = :skala_usaha)
                AND (:risiko_usaha IS NULL OR drp.risiko_proyek_nama = :risiko_usaha)
                AND (:tahun IS NULL OR dt.tahun = :tahun)

            GROUP BY CAST(dt.tahun AS INTEGER)
            ORDER BY label;
        """,

        # =========================================================
        # 2. INVESTASI PMA vs PMDN (MULTI DATASET)
        # =========================================================
        "investasi_modal": """
           SELECT
                dsm.status_modal_nama AS label,
                SUM(fp.jumlah_investasi) AS value
            FROM dw.fact_proyek fp

            JOIN dw.dim_status_modal dsm
                ON fp.status_modal_key = dsm.status_modal_key

            -- lokasi
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key

            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)

            GROUP BY dsm.status_modal_nama
            ORDER BY value DESC;
        """,

        # =========================================================
        # 3. INVESTASI SEKTOR PEMBINA (TOP 5 PER TAHUN)
        # =========================================================
        "investasi_sektor": """
            WITH top_sektor AS (
                SELECT
                    dsp.sektor_pembina_nama
                FROM dw.fact_proyek fp

                JOIN dw.dim_kbli dk
                    ON fp.kbli_key = dk.kbli_key
                JOIN dw.dim_sektor_pembina dsp
                    ON dk.sektor_pembina_key = dsp.sektor_pembina_key

                -- lokasi
                JOIN dw.dim_alamat da
                    ON fp.alamat_key = da.alamat_key
                JOIN dw.dim_kelurahan dkel
                    ON da.kelurahan_key = dkel.kelurahan_key
                JOIN dw.dim_kecamatan dkec
                    ON dkel.kecamatan_key = dkec.kecamatan_key

                WHERE
                    (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)

                GROUP BY dsp.sektor_pembina_nama
                ORDER BY SUM(fp.jumlah_investasi) DESC
                LIMIT 5
            )

            SELECT
                dt.tahun,
                dsp.sektor_pembina_nama,
                SUM(fp.jumlah_investasi) AS total_investasi
            FROM dw.fact_proyek fp

            JOIN dw.dim_tanggal dt
                ON fp.tanggal_key = dt.tanggal_key
            JOIN dw.dim_kbli dk
                ON fp.kbli_key = dk.kbli_key
            JOIN dw.dim_sektor_pembina dsp
                ON dk.sektor_pembina_key = dsp.sektor_pembina_key

            -- lokasi
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key

            WHERE
                dsp.sektor_pembina_nama IN (
                    SELECT sektor_pembina_nama FROM top_sektor
                )
                AND (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
                AND (:tahun IS NULL OR dt.tahun = :tahun)

            GROUP BY
                dt.tahun,
                dsp.sektor_pembina_nama
            ORDER BY
                dt.tahun,
                total_investasi DESC;

        """,
        "investasi_kbli_tahunan": """
            WITH top_kbli AS (
                SELECT
                    dk.kbli_judul
                FROM dw.fact_proyek fp
                JOIN dw.dim_kbli dk
                    ON fp.kbli_key = dk.kbli_key
                GROUP BY dk.kbli_judul
                ORDER BY SUM(fp.jumlah_investasi) DESC
                LIMIT 5
            )

            SELECT
                dt.tahun,
                dk.kbli_judul,
                SUM(fp.jumlah_investasi) AS total_investasi
            FROM dw.fact_proyek fp

            JOIN dw.dim_tanggal dt
                ON fp.tanggal_key = dt.tanggal_key
            JOIN dw.dim_kbli dk
                ON fp.kbli_key = dk.kbli_key

            WHERE
                dk.kbli_judul IN (
                    SELECT kbli_judul FROM top_kbli
                )

            GROUP BY
                dt.tahun,
                dk.kbli_judul
            ORDER BY
                dt.tahun,
                total_investasi DESC;
        """,
        "investasi_jenis_proyek": """
            SELECT
                fp.jenis_proyek AS label,
                SUM(fp.jumlah_investasi) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key            
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY fp.jenis_proyek
            ORDER BY value DESC;
        """,
        "investasi_topkecamatan": """
            WITH top_kecamatan AS (
                SELECT
                    dkec.kecamatan_nama
                FROM dw.fact_proyek fp

                -- join lokasi
                JOIN dw.dim_alamat da
                    ON fp.alamat_key = da.alamat_key
                JOIN dw.dim_kelurahan dkel
                    ON da.kelurahan_key = dkel.kelurahan_key
                JOIN dw.dim_kecamatan dkec
                    ON dkel.kecamatan_key = dkec.kecamatan_key

                GROUP BY dkec.kecamatan_nama
                ORDER BY SUM(fp.jumlah_investasi) DESC
                LIMIT 5
            )

            SELECT
                dt.tahun,
                dkec.kecamatan_nama,
                SUM(fp.jumlah_investasi) AS total_investasi
            FROM dw.fact_proyek fp

            -- join waktu
            JOIN dw.dim_tanggal dt
                ON fp.tanggal_key = dt.tanggal_key

            -- join lokasi
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key

            WHERE
                dkec.kecamatan_nama IN (
                    SELECT kecamatan_nama FROM top_kecamatan
                )
                AND (:tahun IS NULL OR dt.tahun = :tahun)

            GROUP BY
                dt.tahun,
                dkec.kecamatan_nama
            ORDER BY
                dt.tahun,
                total_investasi DESC;

        """,
        "tki_per_tahun": """
            SELECT
                dt.tahun AS label,
                SUM(fp.tki) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_tanggal dt
                ON fp.tanggal_key = dt.tanggal_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY dt.tahun
            ORDER BY dt.tahun;
        """,
        "top_tki_per_sektor": """
            SELECT
                dsp.sektor_pembina_nama AS label,
                SUM(fp.tki) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_kbli dk
                ON fp.kbli_key = dk.kbli_key
            JOIN dw.dim_sektor_pembina dsp
                ON dk.sektor_pembina_key = dsp.sektor_pembina_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY dsp.sektor_pembina_nama
            ORDER BY value DESC
            LIMIT 5;
        """,
        "top_tki_jenis_perusahaan": """
            SELECT
                djp.jenis_perusahaan_nama AS label,
                SUM(fp.tki) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_jenis_perusahaan djp
                ON fp.jenis_perusahaan_key = djp.jenis_perusahaan_key
            JOIN dw.dim_skala_usaha dsu
                ON fp.skala_usaha_key = dsu.skala_usaha_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
                AND (:skala_usaha IS NULL OR dsu.skala_usaha_nama = :skala_usaha)
            GROUP BY djp.jenis_perusahaan_nama
            ORDER BY value DESC
            LIMIT 5;
        """,
        "tki_per_resiko_proyek": """
            SELECT
                drp.risiko_proyek_nama AS label,
                SUM(fp.tki) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_risiko_proyek drp
                ON fp.risiko_proyek_key = drp.risiko_proyek_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY drp.risiko_proyek_nama
            ORDER BY value DESC;
        """,
        "tki_per_skala_usaha": """
            SELECT
                dsu.skala_usaha_nama AS label,
                SUM(fp.tki) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_skala_usaha dsu
                ON fp.skala_usaha_key = dsu.skala_usaha_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY dsu.skala_usaha_nama
            ORDER BY value DESC;
        """,
        "top_jenis_kbli_by_tki": """
            SELECT
                dk.kbli_judul AS label,
                SUM(fp.tki) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_kbli dk
                ON fp.kbli_key = dk.kbli_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY dk.kbli_judul
            ORDER BY value DESC
            LIMIT 5;
        """,
        "perbandingan_tki_modal": """
            SELECT
                dsm.status_modal_nama AS label,
                SUM(fp.tki) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_status_modal dsm
                ON fp.status_modal_key = dsm.status_modal_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY dsm.status_modal_nama
            ORDER BY value DESC;
        """,
        "top_5_tki_kecamatan": """
            SELECT
                dkec.kecamatan_nama AS label,
                SUM(fp.tki) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            GROUP BY dkec.kecamatan_nama
            ORDER BY value DESC
            LIMIT 5;
        """,
        "resiko_per_tahun": """
            SELECT
                dt.tahun AS tahun,
                drp.risiko_proyek_nama AS risiko,
                COUNT(fp.proyek_key) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_tanggal dt
                ON fp.tanggal_key = dt.tanggal_key
            JOIN dw.dim_risiko_proyek drp
                ON fp.risiko_proyek_key = drp.risiko_proyek_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY
                dt.tahun,
                drp.risiko_proyek_nama
            ORDER BY
                dt.tahun,
                drp.risiko_proyek_nama;
        """,
        "total_keseluruhan_resiko": """
            SELECT
                drp.risiko_proyek_nama AS label,
                COUNT(fp.proyek_key) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_risiko_proyek drp
                ON fp.risiko_proyek_key = drp.risiko_proyek_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY drp.risiko_proyek_nama
            ORDER BY value DESC;
        """,
        "rata_rata_investasi_per_resiko": """
            SELECT
                drp.risiko_proyek_nama AS label,
                AVG(fp.jumlah_investasi) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_risiko_proyek drp
                ON fp.risiko_proyek_key = drp.risiko_proyek_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY drp.risiko_proyek_nama
            ORDER BY value DESC;
        """,
        "top_jenis_perusahaan_by_resiko": """
            WITH top_jenis AS (
                SELECT
                    fp.jenis_perusahaan_key
                FROM dw.fact_proyek fp
                JOIN dw.dim_alamat da
                    ON fp.alamat_key = da.alamat_key
                JOIN dw.dim_kelurahan dkel
                    ON da.kelurahan_key = dkel.kelurahan_key
                JOIN dw.dim_kecamatan dkec
                    ON dkel.kecamatan_key = dkec.kecamatan_key
                WHERE
                    (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
                GROUP BY fp.jenis_perusahaan_key
                ORDER BY COUNT(fp.proyek_key) DESC
                LIMIT 5
            )
            SELECT
                djp.jenis_perusahaan_nama,
                drp.risiko_proyek_nama,
                COUNT(fp.proyek_key) AS jumlah_proyek
            FROM dw.fact_proyek fp
            JOIN top_jenis tj
                ON fp.jenis_perusahaan_key = tj.jenis_perusahaan_key
            JOIN dw.dim_jenis_perusahaan djp
                ON fp.jenis_perusahaan_key = djp.jenis_perusahaan_key
            JOIN dw.dim_risiko_proyek drp
                ON fp.risiko_proyek_key = drp.risiko_proyek_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY
                djp.jenis_perusahaan_nama,
                drp.risiko_proyek_nama
            ORDER BY
                djp.jenis_perusahaan_nama,
                drp.risiko_proyek_nama;

        """,
        "resiko_by_skala_usaha": """
            SELECT
                dsu.skala_usaha_nama,
                drp.risiko_proyek_nama,
                COUNT(fp.proyek_key) AS jumlah_proyek
            FROM dw.fact_proyek fp
            JOIN dw.dim_skala_usaha dsu
                ON fp.skala_usaha_key = dsu.skala_usaha_key
            JOIN dw.dim_risiko_proyek drp
                ON fp.risiko_proyek_key = drp.risiko_proyek_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY
                dsu.skala_usaha_nama,
                drp.risiko_proyek_nama
            ORDER BY
                dsu.skala_usaha_nama,
                drp.risiko_proyek_nama;
        """,
        "resiko_by_kbli": """
            WITH fact_filtered AS (
                SELECT
                    fp.proyek_key,
                    fp.kbli_key,
                    fp.risiko_proyek_key
                FROM dw.fact_proyek fp
                JOIN dw.dim_alamat da
                    ON fp.alamat_key = da.alamat_key
                JOIN dw.dim_kelurahan dkel
                    ON da.kelurahan_key = dkel.kelurahan_key
                JOIN dw.dim_kecamatan dkec
                    ON dkel.kecamatan_key = dkec.kecamatan_key
                WHERE
                    (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            ),
            top_kbli AS (
                SELECT
                    kbli_key
                FROM fact_filtered
                GROUP BY kbli_key
                ORDER BY COUNT(*) DESC
                LIMIT 5
            )
            SELECT
                dk.kbli_judul            AS judul_kbli,
                drp.risiko_proyek_nama   AS uraian_resiko,
                COUNT(ff.proyek_key)     AS jumlah_proyek
            FROM fact_filtered ff
            JOIN top_kbli tk
                ON ff.kbli_key = tk.kbli_key
            JOIN dw.dim_kbli dk
                ON ff.kbli_key = dk.kbli_key
            JOIN dw.dim_risiko_proyek drp
                ON ff.risiko_proyek_key = drp.risiko_proyek_key
            GROUP BY
                dk.kbli_judul,
                drp.risiko_proyek_nama
            ORDER BY
                dk.kbli_judul,
                drp.risiko_proyek_nama;


        """,
        "top_5_kecamatan_by_resiko": """
            WITH top_kecamatan AS (
                SELECT
                    dkec.kecamatan_key
                FROM dw.fact_proyek fp
                JOIN dw.dim_alamat da
                    ON fp.alamat_key = da.alamat_key
                JOIN dw.dim_kelurahan dkel
                    ON da.kelurahan_key = dkel.kelurahan_key
                JOIN dw.dim_kecamatan dkec
                    ON dkel.kecamatan_key = dkec.kecamatan_key
                GROUP BY dkec.kecamatan_key
                ORDER BY COUNT(fp.proyek_key) DESC
                LIMIT 5
            )
            SELECT
                dkec.kecamatan_nama,
                drp.risiko_proyek_nama,
                COUNT(fp.proyek_key) AS jumlah_proyek
            FROM dw.fact_proyek fp
            JOIN top_kecamatan tk
                ON fp.alamat_key IS NOT NULL
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
                AND dkec.kecamatan_key = tk.kecamatan_key
            JOIN dw.dim_risiko_proyek drp
                ON fp.risiko_proyek_key = drp.risiko_proyek_key
            GROUP BY
                dkec.kecamatan_nama,
                drp.risiko_proyek_nama
            ORDER BY
                dkec.kecamatan_nama,
                drp.risiko_proyek_nama;
        """,
        "rata-rata_investasi_by_resiko": """
            SELECT 
                drp.risiko_proyek_nama,
                AVG(fp.investasi) AS rata_rata_investasi
            FROM dw.fact_proyek fp
            JOIN dw.dim_risiko_proyek drp
                ON fp.risiko_proyek_key = drp.risiko_proyek_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY
                drp.risiko_proyek_nama
            ORDER BY
                rata_rata_investasi DESC;
        """,
        "trend_per_tahun_skala_usaha": """
            SELECT
                dt.tahun AS tahun,
                dsu.skala_usaha_nama AS skala_usaha,
                COUNT(fp.proyek_key) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_tanggal dt
                ON fp.tanggal_key = dt.tanggal_key
            JOIN dw.dim_skala_usaha dsu
                ON fp.skala_usaha_key = dsu.skala_usaha_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY
                dt.tahun,
                dsu.skala_usaha_nama
            ORDER BY
                dt.tahun ASC,
                dsu.skala_usaha_nama ASC;
        """,
        "luas_tanah_skala_usaha": """
            SELECT
                dsu.skala_usaha_nama AS skala_usaha,
                SUM(COALESCE(fp.luas_tanah, 0)) AS total_luas_tanah
            FROM dw.fact_proyek fp
            JOIN dw.dim_skala_usaha dsu
                ON fp.skala_usaha_key = dsu.skala_usaha_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY
                dsu.skala_usaha_nama
            ORDER BY
                total_luas_tanah DESC;
        """,
        "penanaman_modal_per_skala":"""
            SELECT
                dsm.status_modal_nama AS status_modal,
                dsu.skala_usaha_nama AS skala_usaha,
                COUNT(fp.proyek_key) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_status_modal dsm
                ON fp.status_modal_key = dsm.status_modal_key
            JOIN dw.dim_skala_usaha dsu
                ON fp.skala_usaha_key = dsu.skala_usaha_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY
                dsm.status_modal_nama,
                dsu.skala_usaha_nama
            ORDER BY
                dsm.status_modal_nama ASC,
                dsu.skala_usaha_nama ASC;
        """,
        "top_5_sektor_by_skala": """
            WITH top_sektor AS (
                SELECT
                    dsp.sektor_pembina_nama
                FROM dw.fact_proyek fp
                JOIN dw.dim_kbli dk
                    ON fp.kbli_key = dk.kbli_key
                JOIN dw.dim_sektor_pembina dsp
                    ON dk.sektor_pembina_key = dsp.sektor_pembina_key
                JOIN dw.dim_alamat da
                    ON fp.alamat_key = da.alamat_key
                JOIN dw.dim_kelurahan dkel
                    ON da.kelurahan_key = dkel.kelurahan_key
                JOIN dw.dim_kecamatan dkec
                    ON dkel.kecamatan_key = dkec.kecamatan_key
                WHERE
                    (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
                GROUP BY
                    dsp.sektor_pembina_nama
                ORDER BY
                    COUNT(fp.proyek_key) DESC
                LIMIT 5
            )
            SELECT
                dsp.sektor_pembina_nama AS sektor,
                dsu.skala_usaha_nama AS skala_usaha,
                COUNT(fp.proyek_key) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_kbli dk
                ON fp.kbli_key = dk.kbli_key
            JOIN dw.dim_sektor_pembina dsp
                ON dk.sektor_pembina_key = dsp.sektor_pembina_key
            JOIN dw.dim_skala_usaha dsu
                ON fp.skala_usaha_key = dsu.skala_usaha_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            JOIN top_sektor ts
                ON dsp.sektor_pembina_nama = ts.sektor_pembina_nama
            WHERE
                (:skala_usaha IS NULL OR dsu.skala_usaha_nama = :skala_usaha)
            GROUP BY
                dsp.sektor_pembina_nama,
                dsu.skala_usaha_nama
            ORDER BY
                sektor,
                skala_usaha;
        """,
        "total_keseluruhan_skala_usaha": """
            SELECT
                dsu.skala_usaha_nama AS label,
                COUNT(fp.skala_usaha_key) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_skala_usaha dsu
                ON fp.skala_usaha_key = dsu.skala_usaha_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY dsu.skala_usaha_nama
            ORDER BY value DESC;
        """,
        "top_5_kbli_by_skala": """
            WITH top_kbli AS (
                SELECT
                    dk.kbli_judul
                FROM dw.fact_proyek fp
                JOIN dw.dim_kbli dk
                    ON fp.kbli_key = dk.kbli_key
                JOIN dw.dim_alamat da
                    ON fp.alamat_key = da.alamat_key
                JOIN dw.dim_kelurahan dkel
                    ON da.kelurahan_key = dkel.kelurahan_key
                JOIN dw.dim_kecamatan dkec
                    ON dkel.kecamatan_key = dkec.kecamatan_key
                WHERE
                    (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
                GROUP BY
                    dk.kbli_judul
                ORDER BY
                    COUNT(fp.proyek_key) DESC
                LIMIT 5
            )
            SELECT
                dk.kbli_judul AS kbli,
                dsu.skala_usaha_nama AS skala_usaha,
                COUNT(fp.proyek_key) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_kbli dk
                ON fp.kbli_key = dk.kbli_key
            JOIN dw.dim_skala_usaha dsu
                ON fp.skala_usaha_key = dsu.skala_usaha_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            JOIN top_kbli tk
                ON dk.kbli_judul = tk.kbli_judul
            WHERE
                (:skala_usaha IS NULL OR dsu.skala_usaha_nama = :skala_usaha)
            GROUP BY
                dk.kbli_judul,
                dsu.skala_usaha_nama
            ORDER BY
                kbli,
                skala_usaha;
        """,
        "top_5_kbli_per_tahun": """
            SELECT
                t.tahun,
                t.kbli_judul,
                t.value
            FROM (
                SELECT DISTINCT dt.tahun
                FROM dw.fact_proyek fp
                JOIN dw.dim_tanggal dt
                    ON fp.tanggal_key = dt.tanggal_key
            ) tahun_list
            JOIN LATERAL (
                SELECT
                    dt.tahun,
                    dk.kbli_judul,
                    COUNT(fp.proyek_key) AS value
                FROM dw.fact_proyek fp
                JOIN dw.dim_tanggal dt
                    ON fp.tanggal_key = dt.tanggal_key
                JOIN dw.dim_kbli dk
                    ON fp.kbli_key = dk.kbli_key
                WHERE dt.tahun = tahun_list.tahun
                GROUP BY
                    dt.tahun,
                    dk.kbli_judul
                ORDER BY
                    value DESC
                LIMIT 5
            ) t ON TRUE
            ORDER BY
                t.tahun ASC,
                t.value DESC;
        """,
        "top_perusahaan_kbli_terbanyak": """
            SELECT
                dp.perusahaan_nama,
                COUNT(fp.kbli_key) AS jumlah_kbli
            FROM dw.fact_proyek fp
            JOIN dw.dim_perusahaan dp
                ON fp.perusahaan_key = dp.perusahaan_key
            JOIN dw.dim_kbli dk
                ON fp.kbli_key = dk.kbli_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY
                dp.perusahaan_nama
            ORDER BY
                jumlah_kbli DESC
            LIMIT 5;
        """,
        "total_inevestasi_per_kbli": """
            SELECT
                dk.kbli_judul AS kbli,
                SUM(COALESCE(fp.jumlah_investasi, 0)) AS jumlah_investasi
            FROM dw.fact_proyek fp
            JOIN dw.dim_kbli dk
                ON fp.kbli_key = dk.kbli_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY
                dk.kbli_judul
            ORDER BY
                jumlah_investasi DESC
            LIMIT 5;
        """,
        "jenis_kbli_terbanyak": """
            SELECT
                dk.kbli_judul AS kbli_judul,
                COUNT(fp.kbli_key) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_kbli dk
                ON fp.kbli_key = dk.kbli_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY
                dk.kbli_judul
            ORDER BY
                value DESC
            LIMIT 5;
        """,
        "total_tki": """
            SELECT
                SUM(COALESCE(fp.tki, 0)) AS total_tki
            FROM dw.fact_proyek fp;
        """,
        "total_investasi": """
            SELECT
                SUM(COALESCE(fp.jumlah_investasi, 0)) AS total_investasi
            FROM dw.fact_proyek fp;
        """,
        "proyek_aktif": """
            SELECT
                COUNT(fp.proyek_key) AS total_proyek_aktif
            FROM dw.fact_proyek fp;
        """,
        "resiko_proyek_dominan": """
            SELECT
                drp.risiko_proyek_nama AS resiko_dominan
            FROM dw.fact_proyek fp
            JOIN dw.dim_risiko_proyek drp
                ON fp.risiko_proyek_key = drp.risiko_proyek_key
            GROUP BY
                drp.risiko_proyek_nama
            ORDER BY
                COUNT(fp.proyek_key) DESC
            LIMIT 1;
        """,
        "top_jenis_perusahaan":"""
            SELECT
                djp.jenis_perusahaan_nama AS label,
                COUNT(fp.proyek_key) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_jenis_perusahaan djp
                ON fp.jenis_perusahaan_key = djp.jenis_perusahaan_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY
                djp.jenis_perusahaan_nama
            ORDER BY
                value DESC
            LIMIT 5;
        """,
        "total_perusahaan_per_tahun":"""
            SELECT
                dt.tahun AS label,
                COUNT(DISTINCT dp.perusahaan_nama) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_perusahaan dp
                ON fp.perusahaan_key = dp.perusahaan_key
            JOIN dw.dim_tanggal dt
                ON fp.tanggal_key = dt.tanggal_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                dp.perusahaan_nama IS NOT NULL
                AND (:kecamatan IS NULL OR dkec.kecamatan_nama = :kecamatan)
            GROUP BY
                dt.tahun
            ORDER BY
                dt.tahun ASC;
        """,
        "top_5_kecamatan":"""
            SELECT
                dkec.kecamatan_nama AS label,
                COUNT(DISTINCT dp.perusahaan_nama) AS value
            FROM dw.fact_proyek fp
            JOIN dw.dim_perusahaan dp
                ON fp.perusahaan_key = dp.perusahaan_key
            JOIN dw.dim_alamat da
                ON fp.alamat_key = da.alamat_key
            JOIN dw.dim_kelurahan dkel
                ON da.kelurahan_key = dkel.kelurahan_key
            JOIN dw.dim_kecamatan dkec
                ON dkel.kecamatan_key = dkec.kecamatan_key
            WHERE
                dp.perusahaan_nama IS NOT NULL
            GROUP BY
                dkec.kecamatan_nama
            ORDER BY
                value DESC
            LIMIT 5;
        """

    }

    if chart not in queries:
        print(f"Chart '{chart}' not found in queries.")
        return []

    return db.execute(
        text(queries[chart]),
        {
            "kecamatan": kecamatan,
            "skala_usaha": skala_usaha,
            "risiko_usaha": risiko_usaha,
            "tahun": tahun,
        }
    ).fetchall()
