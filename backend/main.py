from pathlib import Path
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd

app = FastAPI(title="XSMB Analysis API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ROOT_DIR = Path(__file__).resolve().parent.parent
SPARSE_PATH = ROOT_DIR / "data" / "xsmb-sparse.json"
RAW_PATH = ROOT_DIR / "data" / "xsmb.json"

province_map = {
    0: "Ha Noi",
    1: "Quang Ninh",
    2: "Bac Ninh",
    3: "Hai Phong",
    4: "Nam Dinh",
    5: "Thai Binh",
    6: "Hai Duong",
}

weekday_vi = {
    0: "Thu 2",
    1: "Thu 3",
    2: "Thu 4",
    3: "Thu 5",
    4: "Thu 6",
    5: "Thu 7",
    6: "Chu nhat",
}


def load_sparse():
    df = pd.read_json(SPARSE_PATH)
    df["date"] = pd.to_datetime(df["date"])
    df["weekday"] = df["date"].dt.weekday
    df["weekday_name"] = df["weekday"].map(weekday_vi)
    df["province"] = df["weekday"].map(province_map)
    return df


def load_raw():
    df = pd.read_json(RAW_PATH)
    df["date"] = pd.to_datetime(df["date"])
    df["weekday"] = df["date"].dt.weekday
    df["weekday_name"] = df["weekday"].map(weekday_vi)
    df["province"] = df["weekday"].map(province_map)
    df["special_last2"] = df["special"].astype(str).str[-2:]
    return df


def number_columns(df):
    return [col for col in df.columns if str(col).zfill(2).isdigit()]


@app.get("/")
def root():
    return {"status": "ok", "message": "XSMB Analysis API"}


@app.get("/latest")
def latest():
    raw = load_raw()
    last = raw.sort_values("date").iloc[-1]

    return {
        "date": last["date"].strftime("%Y-%m-%d"),
        "weekday": last["weekday_name"],
        "province": last["province"],
        "special": str(last["special"]),
        "special_last2": str(last["special_last2"]),
    }


@app.get("/stats/top-loto")
def top_loto(days: int = Query(30, ge=1), limit: int = Query(10, ge=1, le=100)):
    df = load_sparse().sort_values("date").tail(days)
    cols = number_columns(df)
    counts = df[cols].sum().sort_values(ascending=False).head(limit)

    return [
        {"number": str(number).zfill(2), "count": int(count)}
        for number, count in counts.items()
    ]


@app.get("/stats/gan-loto")
def gan_loto(limit: int = Query(10, ge=1, le=100)):
    df = load_sparse().sort_values("date")
    cols = number_columns(df)
    latest_date = df["date"].max()

    results = []

    for number in cols:
        appeared = df[df[number] > 0]

        if appeared.empty:
            gan_days = len(df)
            last_date = None
        else:
            last_date_value = appeared["date"].max()
            gan_days = (latest_date - last_date_value).days
            last_date = last_date_value.strftime("%Y-%m-%d")

        results.append({
            "number": str(number).zfill(2),
            "gan_days": int(gan_days),
            "last_date": last_date,
        })

    return sorted(results, key=lambda x: x["gan_days"], reverse=True)[:limit]


@app.get("/stats/by-weekday")
def by_weekday(
    weekday: int = Query(..., ge=0, le=6),
    limit: int = Query(10, ge=1, le=100),
):
    df = load_sparse()
    df = df[df["weekday"] == weekday]
    cols = number_columns(df)
    counts = df[cols].sum().sort_values(ascending=False).head(limit)

    return {
        "weekday": weekday_vi[weekday],
        "province": province_map[weekday],
        "top": [
            {"number": str(number).zfill(2), "count": int(count)}
            for number, count in counts.items()
        ],
    }


@app.get("/stats/special")
def special_stats(
    weekday: int | None = Query(None, ge=0, le=6),
    limit: int = Query(10, ge=1, le=100),
):
    df = load_raw()

    if weekday is not None:
        df = df[df["weekday"] == weekday]

    counts = df["special_last2"].value_counts().head(limit)

    return [
        {"number": str(number).zfill(2), "count": int(count)}
        for number, count in counts.items()
    ]


@app.get("/results/by-weekday")
def results_by_weekday(
    weekday: int = Query(..., ge=0, le=6),
    limit: int = Query(500, ge=1, le=2000),
):
    df = load_raw()
    df = df[df["weekday"] == weekday]
    df = df.sort_values("date", ascending=False).head(limit)

    results = []

    for _, row in df.iterrows():
        results.append({
            "date": row["date"].strftime("%Y-%m-%d"),
            "weekday": row["weekday_name"],
            "province": row["province"],
            "special": str(row["special"]).zfill(5),
            "de": str(row["special_last2"]).zfill(2),

            "prize1": str(row["prize1"]).zfill(5),

            "prize2": [
                str(row["prize2_1"]).zfill(5),
                str(row["prize2_2"]).zfill(5),
            ],

            "prize3": [
                str(row["prize3_1"]).zfill(5),
                str(row["prize3_2"]).zfill(5),
                str(row["prize3_3"]).zfill(5),
                str(row["prize3_4"]).zfill(5),
                str(row["prize3_5"]).zfill(5),
                str(row["prize3_6"]).zfill(5),
            ],

            "prize4": [
                str(row["prize4_1"]).zfill(4),
                str(row["prize4_2"]).zfill(4),
                str(row["prize4_3"]).zfill(4),
                str(row["prize4_4"]).zfill(4),
            ],

            "prize5": [
                str(row["prize5_1"]).zfill(4),
                str(row["prize5_2"]).zfill(4),
                str(row["prize5_3"]).zfill(4),
                str(row["prize5_4"]).zfill(4),
                str(row["prize5_5"]).zfill(4),
                str(row["prize5_6"]).zfill(4),
            ],

            "prize6": [
                str(row["prize6_1"]).zfill(3),
                str(row["prize6_2"]).zfill(3),
                str(row["prize6_3"]).zfill(3),
            ],

            "prize7": [
                str(row["prize7_1"]).zfill(2),
                str(row["prize7_2"]).zfill(2),
                str(row["prize7_3"]).zfill(2),
                str(row["prize7_4"]).zfill(2),
            ],
        })

    return {
        "weekday": weekday_vi[weekday],
        "province": province_map[weekday],
        "total": len(results),
        "results": results,
    }

@app.get("/predict/top")
def predict_top(
    weekday: int | None = Query(None, ge=0, le=6),
    days: int = Query(60, ge=7),
    limit: int = Query(10, ge=1, le=100),
):
    df_all = load_sparse().sort_values("date")
    cols = number_columns(df_all)
    recent = df_all.tail(days)
    latest_date = df_all["date"].max()

    scores = []

    for number in cols:
        freq_recent = recent[number].sum()
        freq_all = df_all[number].sum()

        appeared = df_all[df_all[number] > 0]

        if appeared.empty:
            gan_days = len(df_all)
        else:
            gan_days = (latest_date - appeared["date"].max()).days

        if weekday is not None:
            weekday_df = df_all[df_all["weekday"] == weekday]
            weekday_freq = weekday_df[number].sum()
        else:
            weekday_freq = 0

        last_7 = df_all.tail(7)[number].sum()
        prev_7 = df_all.tail(14).head(7)[number].sum()
        momentum = last_7 - prev_7

        score = (
            float(freq_recent) * 0.40
            + float(gan_days) * 0.25
            + float(weekday_freq) * 0.25
            + float(momentum) * 0.10
        )

        scores.append({
            "number": str(number).zfill(2),
            "score": round(score, 2),
            "freq_recent": int(freq_recent),
            "freq_all": int(freq_all),
            "gan_days": int(gan_days),
            "weekday_freq": int(weekday_freq),
            "momentum": int(momentum),
        })

    scores = sorted(scores, key=lambda x: x["score"], reverse=True)

    return {
        "note": "Ket qua chi la phan tich thong ke, khong dam bao chinh xac.",
        "weekday": weekday_vi.get(weekday) if weekday is not None else None,
        "province": province_map.get(weekday) if weekday is not None else None,
        "top": scores[:limit],
    }

@app.get("/compare/today")
def compare_today(
    weeks: int = Query(8, ge=1, le=52),
    days: int = Query(10, ge=1, le=60),
):
    from datetime import datetime
    from zoneinfo import ZoneInfo

    now = datetime.now(ZoneInfo("Asia/Ho_Chi_Minh"))
    today = pd.Timestamp(now.date())
    today_weekday = today.weekday()

    raw = load_raw().sort_values("date", ascending=False)

    same_weekday_df = raw[
        (raw["weekday"] == today_weekday) &
        (raw["date"] < today)
    ].head(weeks)

    recent_days_df = raw[
        raw["date"] < today
    ].head(days)

    return {
        "today": today.strftime("%Y-%m-%d"),
        "weekday": weekday_vi[today_weekday],
        "province": province_map[today_weekday],

        "same_weekday": [
            {
                "label": f"{index + 1} tuần trước",
                "date": row["date"].strftime("%Y-%m-%d"),
                "special": str(row["special"]).zfill(5),
                "de": str(row["special_last2"]).zfill(2),
            }
            for index, (_, row) in enumerate(same_weekday_df.iterrows())
        ],

        "recent_days": [
            {
                "label": "Hôm qua" if index == 0 else f"{index + 1} ngày trước",
                "date": row["date"].strftime("%Y-%m-%d"),
                "weekday": row["weekday_name"],
                "province": row["province"],
                "special": str(row["special"]).zfill(5),
                "de": str(row["special_last2"]).zfill(2),
            }
            for index, (_, row) in enumerate(recent_days_df.iterrows())
        ],
    }