# rfm_pipeline.py

import os
import numpy as np
import pandas as pd

from sqlalchemy import create_engine, text
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

# ============================================
# 1. Koneksi ke database
# ============================================
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "5432")
DB_NAME = os.getenv("DB_NAME", "insight_db")
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASS = os.getenv("DB_PASS", "kutengbaik")

DATABASE_URL = (
    f"postgresql+psycopg2://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)
engine = create_engine(DATABASE_URL)


# ============================================
# 2. Load data dari PostgreSQL
# ============================================
def load_base_dataframe() -> pd.DataFrame:
    """
    Join 4 tabel: transactions, transaction_details, products, customers
    sehingga bentuknya mirip df di Colab.
    """
    query = """
    SELECT
        t.transaction_id,
        t.customer_id,
        t.transaction_date,
        t.total_amount,
        t.payment_method,
        t.shipping_method,
        t.delivery_time,
        t.coupon_code,
        t.city                AS transaction_city,

        td.quantity,
        td.unit_price,
        td.discount           AS item_discount,
        td.total,

        p.product_id,
        p.product_name,
        p.category,
        p.brand,
        p.price,
        p.storage,
        p.color,
        p.release_year,
        p.years_since_release,
        p.sales_factor,

        c.age,
        c.city                AS customer_city
    FROM transactions t
    JOIN transaction_details td
        ON td.transaction_id = t.transaction_id
    JOIN products p
        ON p.product_id = td.product_id
    JOIN customers c
        ON c.customer_id = t.customer_id;
    """
    df = pd.read_sql(query, engine)
    return df


# ============================================
# 3. Preprocessing
# ============================================
def preprocess(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()

    # 1) hapus duplikat
    df = df.drop_duplicates()

    # 2) pastikan transaction_date datetime
    df.loc[:, "transaction_date"] = pd.to_datetime(
        df["transaction_date"], errors="coerce"
    )

    # 3) ubah beberapa kolom ke kategori
    categorical_cols = [
        "product_name",
        "category",
        "brand",
        "storage",
        "color",
        "payment_method",
        "shipping_method",
        "delivery_time",
        "coupon_code",
        "transaction_city",
    ]
    for col in categorical_cols:
        if col in df.columns:
            df.loc[:, col] = df[col].astype("category")

    # 4) pastikan numerik benar-benar numerik
    numeric_cols = [
        "quantity",
        "unit_price",
        "item_discount",
        "total",
        "price",
        "release_year",
        "sales_factor",
        "age",
    ]
    for col in numeric_cols:
        if col in df.columns:
            df.loc[:, col] = pd.to_numeric(df[col], errors="coerce")

    # ---- Validasi seperti di Colab ----
    invalid_quantity = df[df["quantity"] <= 0]
    print("Invalid quantity:", len(invalid_quantity))

    invalid_unit_price = df[df["unit_price"] <= 0]
    print("Invalid unit price:", len(invalid_unit_price))

    invalid_discount = df[df["item_discount"] < 0]
    print("Invalid discount:", len(invalid_discount))

    invalid_total = df[df["total"] <= 0]
    print("Invalid total item:", len(invalid_total))

    invalid_price = df[df["price"] <= 0]
    print("Invalid product price:", len(invalid_price))

    invalid_release_year = df[
        (df["release_year"] < 2015) | (df["release_year"] > 2024)
    ]
    print("Invalid release year:", len(invalid_release_year))

    invalid_sales_factor = df[df["sales_factor"] < 0]
    print("Invalid sales factor:", len(invalid_sales_factor))

    invalid_age = df[(df["age"] < 15) | (df["age"] > 80)]
    print("Invalid age:", len(invalid_age))

    invalid_date = df[df["transaction_date"].isna()]
    print("Invalid transaction_date:", len(invalid_date))

    # 5) Buang baris yang jelas tidak valid
    df = df[df["transaction_date"].notna()]
    df = df[df["total"] > 0]

    return df


# ============================================
# 4. Hitung RFM per customer
# ============================================
def compute_rfm(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()

    # Snapshot date = H+1 transaksi terakhir
    snapshot_date = df["transaction_date"].max() + pd.Timedelta(days=1)
    print("Snapshot date:", snapshot_date.date())

    # Last purchase per customer
    last_purchase = (
        df.groupby("customer_id")["transaction_date"]
        .max()
        .rename("last_purchase")
    )
    last_purchase = pd.to_datetime(last_purchase, errors="coerce")

    # Recency (hari sejak transaksi terakhir)
    recency = (snapshot_date - last_purchase).dt.days.rename("recency")

    # Frequency (jumlah hari transaksi unik)
    frequency = (
        df.groupby("customer_id")["transaction_date"]
        .nunique()
        .rename("frequency")
    )

    # Monetary (total belanja)
    monetary = (
        df.groupby("customer_id")["total"]
        .sum()
        .rename("monetary")
    )

    # Gabung semua
    rfm = pd.concat([last_purchase, recency, frequency, monetary], axis=1)

    print("Jumlah pelanggan unik:", len(rfm))
    return rfm


# ============================================
# 5. Modelling K-Means
# ============================================
def _name_cluster(cluster_id: int) -> str:
    if cluster_id == 1:
        return "Sleeping Regulars"
    elif cluster_id == 2:
        return "Rising Stars"
    elif cluster_id == 3:
        return "Price-Sensitive One-Timers"
    elif cluster_id == 4:
        return "Premium Loyalist"
    return "Unknown"


def run_kmeans(rfm: pd.DataFrame, n_clusters: int = 4) -> pd.DataFrame:
    rfm = rfm.copy()

    # pakai nama kolom lowercase
    X = rfm[["recency", "frequency", "monetary"]].copy()

    # log transform
    X_log = np.log1p(X)

    # scale
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X_log)

    # train model
    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    cluster_labels = kmeans.fit_predict(X_scaled)

    # simpan cluster 1..k
    rfm["cluster_id"] = cluster_labels + 1

    # simpan nama segmen
    rfm["segment_name"] = rfm["cluster_id"].apply(_name_cluster)

    # Silhouette score
    score = silhouette_score(X_scaled, cluster_labels)
    print(f"Silhouette Score: {score:.4f}")

    return rfm


# ============================================
# 6. Simpan hasil ke tabel rfm_features & customer_segments
# ============================================
def save_results_to_db(rfm: pd.DataFrame):
    """
    rfm index = customer_id
    kolom: last_purchase, recency, frequency, monetary, cluster_id, segment_name
    """
    # jadikan customer_id sebagai kolom biasa
    rfm_out = rfm.reset_index()  # index 'customer_id' jadi kolom 'customer_id'

    with engine.begin() as conn:
        # kosongkan isi tabel sebelum isi ulang
        conn.execute(text("TRUNCATE TABLE customer_segments;"))
        conn.execute(text("TRUNCATE TABLE rfm_features;"))

        # ----- isi rfm_features -----
        insert_rfm_sql = text(
            """
            INSERT INTO rfm_features
                (customer_id, recency, frequency, monetary, last_purchase_date, segment_name)
            VALUES
                (:customer_id, :recency, :frequency, :monetary, :last_purchase_date, :segment_name)
            """
        )

        for _, row in rfm_out.iterrows():
            conn.execute(
                insert_rfm_sql,
                {
                    "customer_id": str(row["customer_id"]),
                    "recency": int(row["recency"]),
                    "frequency": int(row["frequency"]),
                    "monetary": float(row["monetary"]),
                    "last_purchase_date": row["last_purchase"],
                    "segment_name": row["segment_name"],
                },
            )

        # ----- pastikan tabel segments berisi 4 segmen -----
        segments = [
            ("premium-loyalist", "Premium Loyalist"),
            ("rising-stars", "Rising Stars"),
            ("sleeping-regulars", "Sleeping Regulars"),
            ("price-sensitive-one-timers", "Price-Sensitive One-Timers"),
        ]

        insert_segment_sql = text(
            """
            INSERT INTO segments (segment_id, segment_name, description)
            VALUES (:segment_id, :segment_name, :description)
            ON CONFLICT (segment_id) DO UPDATE
            SET segment_name = EXCLUDED.segment_name,
                description = EXCLUDED.description;
            """
        )

        for seg_id, seg_name in segments:
            conn.execute(
                insert_segment_sql,
                {
                    "segment_id": seg_id,
                    "segment_name": seg_name,
                    "description": seg_name,
                },
            )

        # ----- isi customer_segments berdasarkan segment_name -----
        insert_cs_sql = text(
            """
            INSERT INTO customer_segments (customer_id, segment_id)
            VALUES (:customer_id, :segment_id)
            """
        )

        for _, row in rfm_out.iterrows():
            seg_name = row["segment_name"]

            if seg_name == "Premium Loyalist":
                seg_id = "premium-loyalist"
            elif seg_name == "Rising Stars":
                seg_id = "rising-stars"
            elif seg_name == "Sleeping Regulars":
                seg_id = "sleeping-regulars"
            else:
                seg_id = "price-sensitive-one-timers"

            conn.execute(
                insert_cs_sql,
                {
                    "customer_id": str(row["customer_id"]),
                    "segment_id": seg_id,
                },
            )

    print("RFM features & customer segments berhasil disimpan ke database.")


# ============================================
# 7. Main
# ============================================
def main():
    print("Load data dari database...")
    df = load_base_dataframe()
    print(f"Total baris: {len(df)}")

    print("Preprocessing...")
    df = preprocess(df)

    print("Hitung RFM...")
    rfm = compute_rfm(df)

    print("Run K-Means...")
    rfm = run_kmeans(rfm, n_clusters=4)

    print("Simpan hasil ke DB...")
    save_results_to_db(rfm)

    print("Selesai.")


if __name__ == "__main__":
    main()