
# 🤖 ML Service - RFM Customer Segmentation

> Machine Learning Pipeline for Customer Segmentation using K-Means Clustering

**Version**: 1.0.0
**Last Updated**: December 14, 2025
**Status**: ✅ Production Ready

---

## 📑 Table of Contents

1. [Overview](#overview)
2. [RFM Methodology](#rfm-methodology)
3. [K-Means Clustering](#k-means-clustering)
4. [Installation & Setup](#installation--setup)
5. [Pipeline Architecture](#pipeline-architecture)
6. [Segment Definitions](#segment-definitions)
7. [Running the Pipeline](#running-the-pipeline)
8. [Output & Results](#output--results)
9. [Performance Metrics](#performance-metrics)
10. [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

The ML Service is a Python-based pipeline that performs customer segmentation using **RFM Analysis** (Recency, Frequency, Monetary) and **K-Means Clustering** algorithm.

### Key Features

- ✅ **Automated RFM Calculation** - Computes Recency, Frequency, Monetary per customer
- ✅ **K-Means Clustering** - Unsupervised learning for automatic segmentation
- ✅ **4 Customer Segments** - Premium Loyalist, Rising Stars, Sleeping Regulars, Price-Sensitive One-Timers
- ✅ **Scalable Pipeline** - Batch processing for large datasets
- ✅ **Database Integration** - Direct connection to Supabase PostgreSQL
- ✅ **Quality Metrics** - Silhouette Score for cluster quality evaluation

---

## 📊 RFM Methodology

### What is RFM?

RFM is a customer segmentation framework based on 3 metrics:

| Metric | Description | Business Meaning |
|--------|-----------|--------------|
| **R** - Recency | Days since last purchase | How recently did the customer transact |
| **F** - Frequency | Number of transactions | How often does the customer buy |
| **M** - Monetary | Total purchase value | How much does the customer spend |

### Why RFM?

- 🎯 **Proven Framework** - Industry standard for customer analytics
- 📈 **Predictive Power** - Strong predictor of customer lifetime value
- 💡 **Actionable Insights** - Directly usable for marketing strategies
- 🚀 **Simple Yet Effective** - Easy to understand, powerful results

### RFM Calculation Formula

```python
# Snapshot date (reference point)
snapshot_date = max(transaction_date) + 1 day

# For each customer:
Recency (R) = snapshot_date - last_purchase_date (in days)
Frequency (F) = count(unique transaction_dates)
Monetary (M) = sum(transaction_amounts)
```

**Example:**
```
Customer A:
- Last Purchase: 2025-12-01
- Snapshot Date: 2025-12-15
- Recency = 14 days
- Frequency = 5 transactions
- Monetary = Rp 25,000,000
```

---

## 🔬 K-Means Clustering

### Algorithm Overview

K-Means is an **unsupervised machine learning algorithm** that groups data points into K clusters based on similarity.

### Why K-Means?

- ✅ **Scalable** - Efficient for large datasets
- ✅ **Interpretable** - Easy to explain to business stakeholders
- ✅ **Fast** - Quick convergence
- ✅ **Suitable for RFM** - Works well with numerical features

### Implementation Details

```python
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

# 1. Feature Selection
X = rfm[['recency', 'frequency', 'monetary']]

# 2. Log Transformation (handles skewness)
X_log = np.log1p(X)

# 3. Standardization (scale features)
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X_log)

# 4. K-Means Clustering
kmeans = KMeans(
    n_clusters=4,      # 4 segments
    random_state=42,   # reproducibility
    n_init=10         # 10 initializations
)
labels = kmeans.fit_predict(X_scaled)
```

### Pre-processing Steps

1. **Log Transformation** (`np.log1p`)
   - Handles right-skewed distributions (common in transaction data)
   - Reduces outlier impact
   - Makes features more normally distributed

2. **Standardization** (`StandardScaler`)
   - Converts features to z-scores (mean=0, std=1)
   - Ensures equal weight for all features
   - Required for distance-based algorithms

### Cluster Quality Metric

**Silhouette Score** - Measures how well clusters are separated

```python
from sklearn.metrics import silhouette_score

score = silhouette_score(X_scaled, labels)
# Range: -1 to 1
# > 0.5 = Good clustering
# > 0.7 = Strong clustering
```

---

## 🛠️ Installation & Setup

### Prerequisites

- **Python** 3.12 or higher
- **PostgreSQL** (via Supabase)
- **pip** package manager

### Step 1: Navigate to ML Service Directory

```bash
cd ml-service
```

### Step 2: Create Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### Step 3: Install Dependencies

```bash
pip install -r requirements.txt
```

**Dependencies:**
```txt
pandas==2.2.2
numpy==1.26.4
scikit-learn==1.5.1
sqlalchemy==2.0.31
psycopg2-binary==2.9.9
python-dotenv==1.0.1
```

### Step 4: Configure Environment

Create `.env` file:

```env
SUPABASE_DB_URL=postgresql://postgres:your-password@db.your-project.supabase.co:5432/postgres
```

Get connection string from:
- Supabase Dashboard → Project Settings → Database → Connection String
- Use "Transaction" pooler mode

---

## 🏗️ Pipeline Architecture

### Data Flow

```
┌─────────────────┐
│  Supabase DB    │
│  (Raw Data)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Load Data       │  ← SQL JOIN (transactions + customers + products)
│ DataFrame       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Preprocessing   │  ← Data cleaning, type conversion
│                 │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Compute RFM     │  ← Calculate R, F, M per customer
│                 │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ K-Means         │  ← Log transform → Scale → Cluster
│ Clustering      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Label Segments  │  ← Map cluster IDs to segment names
│                 │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Save to DB      │  ← Batch insert to rfm_features & segments
│                 │
└─────────────────┘
```

### Pipeline Step Details

#### 1. **Load Data** (`load_base_dataframe`)

```python
def load_base_dataframe() -> pd.DataFrame:
    query = """
    SELECT
        t.transaction_id,
        t.customer_id,
        t.transaction_date,
        t.total_amount,
        c.customer_name,
        c.email,
        c.city,
        p.product_name,
        p.brand,
        p.category
    FROM transactions t
    JOIN customers c ON c.customer_id = t.customer_id
    JOIN transaction_details td ON td.transaction_id = t.transaction_id
    JOIN products p ON p.product_id = td.product_id
    """

    df = pd.read_sql(query, engine)
    return df
```

**Output:** Pandas DataFrame with all transaction data

#### 2. **Preprocessing** (`preprocess`)

- Remove duplicates
- Convert `transaction_date` to datetime
- Cast categorical columns (product_name, brand, etc.)
- Convert numeric columns (quantity, price, etc.)
- Remove invalid rows (null dates, negative amounts)

#### 3. **Compute RFM** (`compute_rfm`)

```python
def compute_rfm(df: pd.DataFrame) -> pd.DataFrame:
    snapshot_date = df['transaction_date'].max() + pd.Timedelta(days=1)

    # Recency: days since last purchase
    last_purchase = df.groupby('customer_id')['transaction_date'].max()
    recency = (snapshot_date - last_purchase).dt.days

    # Frequency: unique transaction dates
    frequency = df.groupby('customer_id')['transaction_date'].nunique()

    # Monetary: total purchase value
    monetary = df.groupby('customer_id')['total'].sum()

    # Combine into RFM dataframe
    rfm = pd.concat([recency, frequency, monetary], axis=1)

    return rfm
```

**Output:** DataFrame with columns: `customer_id`, `recency`, `frequency`, `monetary`

#### 4. **K-Means Clustering** (`run_kmeans`)

```python
def run_kmeans(rfm: pd.DataFrame, n_clusters=4) -> pd.DataFrame:
    # Extract RFM features
    X = rfm[['recency', 'frequency', 'monetary']]

    # Log transformation
    X_log = np.log1p(X)

    # Standardization
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X_log)

    # K-Means clustering
    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    labels = kmeans.fit_predict(X_scaled)

    # Assign cluster IDs (1-based)
    rfm['cluster_id'] = labels + 1

    # Map to segment names
    rfm['segment_name'] = rfm['cluster_id'].apply(label_cluster)

    # Calculate quality metric
    score = silhouette_score(X_scaled, labels)
    print(f"Silhouette Score: {score:.4f}")

    return rfm
```

**Output:** RFM DataFrame + `cluster_id` + `segment_name`

#### 5. **Save Results** (`save_results_to_db`)

Batch insert to database:
- Delete existing `rfm_features` data
- Insert new RFM results (batch size: 2000 rows)
- Upsert segment definitions to `segments` table

---

## 🎯 Segment Definitions

### Cluster Mapping

```python
def label_cluster(cluster_id: int) -> str:
    return {
        1: "Sleeping Regulars",
        2: "Rising Stars",
        3: "Price-Sensitive One-Timers",
        4: "Premium Loyalist"
    }.get(cluster_id, "Unknown")
```

### Segment Characteristics

| Segment | Cluster ID | Recency | Frequency | Monetary | Description |
|---------|------------|---------|-----------|----------|-----------|
| **Premium Loyalist** | 4 | Low (recent) | High | High | Best customers, frequent high-value purchases |
| **Rising Stars** | 2 | Low | Medium | Medium | Growing customers, high potential |
| **Sleeping Regulars** | 1 | High (long ago) | Medium | Medium | Previously active, now inactive |
| **Price-Sensitive One-Timers** | 3 | High | Low (1-2) | Low | One-time or infrequent buyers |

### Typical RFM Patterns

```
Premium Loyalist:
  R: 10-50 days
  F: 5-20 transactions
  M: Rp 15,000,000 - Rp 50,000,000+

Rising Stars:
  R: 20-80 days
  F: 3-8 transactions
  M: Rp 8,000,000 - Rp 20,000,000

Sleeping Regulars:
  R: 120-300 days
  F: 3-10 transactions
  M: Rp 5,000,000 - Rp 15,000,000

Price-Sensitive One-Timers:
  R: 150-400 days
  F: 1-2 transactions
  M: Rp 2,000,000 - Rp 8,000,000
```

---

## 🚀 Running the Pipeline

### Quick Start

```bash
# Activate virtual environment
cd ml-service
source venv/bin/activate  # macOS/Linux
# or
venv\Scripts\activate     # Windows

# Run pipeline
python rfm_pipeline.py
```

### Expected Output

```
🔗 Connect to Supabase via Pooler
URL = postgresql+psycopg2://postgres:***@db.xxx.supabase.co:5432/postgres

Loading data from database...
Total raw rows: 200,000

Preprocessing...
Total rows after cleaning: 199,847

Snapshot date: 2025-12-15
Calculating RFM...
Unique customers: 41,143

Running K-Means...
Silhouette Score: 0.6823

Saving results...
DELETE FROM rfm_features...
Inserting to rfm_features (bulk chunk)...
   → batch 1/21 inserted
   → batch 2/21 inserted
   ...
   → batch 21/21 inserted
rfm_features inserted: 41,143 rows

Upserting to segments...
segments upserted

RFM features & segments successfully saved to database.
Pipeline completed successfully!
```

### Execution Time

| Dataset Size | Execution Time |
|-------------|----------------|
| 50,000 customers | ~30 seconds |
| 100,000 customers | ~1 minute |
| 500,000 customers | ~5 minutes |

---

## 📈 Output & Results

### Database Tables Updated

#### 1. `rfm_features`

Stores RFM scores for each customer:

```sql
SELECT * FROM rfm_features LIMIT 3;
```

| customer_id | recency | frequency | monetary | segment_name | last_purchase_date |
|------------|---------|-----------|----------|--------------|-------------------|
| C00001 | 15 | 8 | 25000000 | Premium Loyalist | 2025-11-30 |
| C00002 | 125 | 4 | 12000000 | Sleeping Regulars | 2025-08-12 |
| C00003 | 280 | 1 | 5500000 | Price-Sensitive One-Timers | 2025-03-10 |

#### 2. `segments`

Segment definitions:

```sql
SELECT * FROM segments;
```

| segment_id | segment_name | description |
|-----------|-------------|-------------|
| premium-loyalist | Premium Loyalist | Premium Loyalist |
| rising-stars | Rising Stars | Rising Stars |
| sleeping-regulars | Sleeping Regulars | Sleeping Regulars |
| price-sensitive-one-timers | Price-Sensitive One-Timers | Price-Sensitive One-Timers |

### Sample Segment Distribution

```
Premium Loyalist:            239 customers (0.58%)
Rising Stars:              6,894 customers (16.76%)
Sleeping Regulars:        15,267 customers (37.11%)
Price-Sensitive One-Timers: 18,743 customers (45.55%)
─────────────────────────────────────────────────
Total:                    41,143 customers (100%)
```

---

## 📊 Performance Metrics

### Silhouette Score Interpretation

| Score Range | Quality | Interpretation |
|------------|---------|--------------|
| 0.71 - 1.0 | Excellent | Strong and well-separated clusters |
| 0.51 - 0.70 | Good | Reasonable structure |
| 0.26 - 0.50 | Weak | Overlapping clusters |
| < 0.25 | Poor | No substantial structure |

**Typical score for this pipeline:** 0.65 - 0.75 (Good)

### Why This Score?

- Customer behavior naturally overlaps
- Some customers are in transition between segments
- RFM features have natural correlations
- Score > 0.5 is acceptable for business segmentation

---

## 🔧 Troubleshooting

### Issue 1: `SUPABASE_DB_URL not found`

**Cause:** `.env` file missing

**Solution:**
```bash
cd ml-service
cp .env.example .env
# Edit .env and add your Supabase connection string
```

### Issue 2: `ModuleNotFoundError: No module named 'pandas'`

**Cause:** Dependencies not installed

**Solution:**
```bash
pip install -r requirements.txt
```

### Issue 3: Database Connection Timeout

**Cause:** Using Session Pooler instead of Transaction Pooler

**Solution:**
- Open Supabase Dashboard → Database → Connection String
- Select "Transaction" mode (port 5432)
- Update `SUPABASE_DB_URL` in `.env`

### Issue 4: Low Silhouette Score (< 0.4)

**Cause & Solutions:**

1. **Insufficient data variance**
   - Ensure diverse customer base (different RFM patterns)
   - Need at least ~1000 customers for good clustering

2. **Feature scaling issues**
   - Check log transformation is applied
   - Verify StandardScaler is used

3. **Wrong number of clusters**
   - Try n_clusters = 3 or 5
   - Use elbow method to find optimal K

### Issue 5: Memory Error on Large Dataset

**Solution:** Use chunked processing

```python
# Modify load_base_dataframe to use chunks
chunksize = 10000
for chunk in pd.read_sql(query, engine, chunksize=chunksize):
    # Process each chunk
    pass
```

---

## 📝 Best Practices

### When to Re-run Pipeline

- **Weekly:** For active business with frequent transactions
- **Monthly:** For moderate transaction volume
- **Quarterly:** For seasonal business

### Data Quality Checks

Before running pipeline:

```sql
-- Check for missing transaction dates
SELECT COUNT(*) FROM transactions WHERE transaction_date IS NULL;

-- Check for negative amounts
SELECT COUNT(*) FROM transactions WHERE total_amount < 0;

-- Check for duplicate customer emails
SELECT email, COUNT(*) FROM customers GROUP BY email HAVING COUNT(*) > 1;
```

### Performance Optimization

1. **Database Indexes:**
   ```sql
   CREATE INDEX idx_transactions_customer ON transactions(customer_id);
   CREATE INDEX idx_transactions_date ON transactions(transaction_date);
   ```

2. **Batch Size Tuning:**
   ```python
   chunk_size = 2000  # Adjust based on memory
   ```

3. **Parallel Processing:**
   ```python
   # Use n_jobs for KMeans
   kmeans = KMeans(n_clusters=4, n_jobs=-1)  # Use all CPU cores
   ```

---

## 🔍 Advanced Topics

### Customizing Segments

To change number of segments:

```python
# In rfm_pipeline.py, modify run_kmeans call:
rfm = run_kmeans(rfm, n_clusters=5)  # 5 segments instead of 4

# Add new cluster mapping:
def label_cluster(cluster_id: int) -> str:
    return {
        1: "Sleeping Regulars",
        2: "Rising Stars",
        3: "Price-Sensitive One-Timers",
        4: "Premium Loyalist",
        5: "VIP Champions"  # New segment
    }.get(cluster_id, "Unknown")
```

### Feature Engineering

Add more features for better segmentation:

```python
# Average order value
rfm['avg_order_value'] = rfm['monetary'] / rfm['frequency']

# Days per transaction
rfm['days_per_transaction'] = rfm['recency'] / rfm['frequency']

# Use in clustering
X = rfm[['recency', 'frequency', 'monetary', 'avg_order_value', 'days_per_transaction']]
```

---

## 📚 References

### Academic Papers

- **K-Means Clustering:** MacQueen, J. (1967). "Some methods for classification and analysis of multivariate observations"
- **RFM Analysis:** Hughes, A.M. (1994). "Strategic Database Marketing"

### Library Documentation

- **scikit-learn:** https://scikit-learn.org/stable/modules/clustering.html#k-means
- **pandas:** https://pandas.pydata.org/docs/
- **SQLAlchemy:** https://docs.sqlalchemy.org/

---

## 🎓 Summary

**The ML Service uses:**
- ✅ RFM Analysis for feature extraction
- ✅ K-Means Clustering for unsupervised segmentation
- ✅ Silhouette Score for quality evaluation
- ✅ Batch processing for scalability

**Output:**
- 4 customer segments with distinct characteristics
- RFM scores per customer
- Actionable insights for marketing strategies

**Next Steps:**
- Use segments in Email CMS for targeted campaigns
- Monitor segment migration over time
- Refine segments based on business feedback

---

**Status**: ✅ **Production Ready**
**Version**: 1.0.0
**Last Updated**: December 14, 2025

---

_Built with ❤️ using Python, scikit-learn, and data science best practices_
