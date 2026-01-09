from fastapi import APIRouter, Depends, Query
from app.core.deps import get_db
from app.crud.database import get_chart_data
from app.schemas.model import ChartResponse

router = APIRouter()

@router.get("/chart", response_model=ChartResponse)
def chart(
    chart: str = Query(...),
    kecamatan: str | None = Query(default=None),
    skala_usaha: str | None = Query(default=None),
    tahun: int | None = Query(default=None),
    db = Depends(get_db)
):
    data = get_chart_data(
        db,
        chart,
        kecamatan=kecamatan,
        skala_usaha=skala_usaha,
        tahun=tahun
    )

    if not data:
        return {"labels": [], "datasets": []}

    labels_set = []
    dataset_map = {}

    for row in data:

        if len(row) == 2:
            label, value = row
            sub_label = "Total"

  
        elif len(row) == 3:
            label, sub_label, value = row

        else:
            raise ValueError(f"Unexpected SQL output: {row}")

        label = str(label)
        value = float(value)

        if label not in labels_set:
            labels_set.append(label)

        if sub_label not in dataset_map:
            dataset_map[sub_label] = []

        dataset_map[sub_label].append(value)

    datasets = [
        {"label": str(k), "data": v}
        for k, v in dataset_map.items()
    ]
    return {"labels": labels_set, "datasets": datasets, }
@router.get("/kpi/{key}")
@router.get("/kpi/{key}")
def get_kpi(
    key: str,
    kecamatan: str | None = Query(default=None),
    tahun: int | None = Query(default=None),
    db = Depends(get_db)
):

    valid_keys = {"total_tki", "total_investasi", "proyek_aktif", "resiko_proyek_dominan"}
    
    if key not in valid_keys:
        return {"value": "0"}
    data = get_chart_data(
        db,
        chart=key,
        kecamatan=kecamatan,
        tahun=tahun
    )

    if not data or len(data) == 0:
        return {"value": "0"}

    row = data[0]
    raw_value = row[0]  


    if key == "total_investasi" and raw_value is not None:
        try:
            num = float(raw_value)
            if num >= 1_000_000_000_000:  
                value = f"{num / 1_000_000_000_000:.2f} T".replace(".", ",")
            elif num >= 1_000_000_000:  
                value = f"{num / 1_000_000_000:.2f} M".replace(".", ",")
            else:
                value = f"{num:,.0f}".replace(",", ".")
        except:
            value = str(raw_value)
    else:
  
        value = str(raw_value) if raw_value is not None else "0"

    if key == "resiko_proyek_dominan":
        value = value.capitalize()

    return {"value": value}