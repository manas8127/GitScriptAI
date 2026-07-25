# Databricks notebook source
# Title: GitScript AI – Story Memory RAG Indexer
# Batch job: embed all scripts for a project and store in pgvector via JDBC
# Can also run as a scheduled Databricks Job nightly

# COMMAND ----------
# MAGIC %md
# MAGIC ## Story Memory RAG Indexer
# MAGIC
# MAGIC Reads all committed scripts from Delta Lake `script_versions`,
# MAGIC chunks them, calls OpenAI Embeddings, and writes back to PostgreSQL pgvector.
# MAGIC
# MAGIC Run: on-demand after large batch uploads, or scheduled nightly.

# COMMAND ----------

dbutils.widgets.text("project_id", "", "Project ID")
dbutils.widgets.text("openai_api_key", "", "OpenAI API Key")
dbutils.widgets.text("pg_jdbc_url", "jdbc:postgresql://localhost:5432/gitscript", "PostgreSQL JDBC URL")

PROJECT_ID = dbutils.widgets.get("project_id")
OPENAI_KEY = dbutils.widgets.get("openai_api_key")
PG_JDBC = dbutils.widgets.get("pg_jdbc_url")

# COMMAND ----------

from pyspark.sql.functions import col, explode, pandas_udf
from pyspark.sql.types import ArrayType, StringType, FloatType, StructType, StructField
import pandas as pd
import openai

CATALOG = "gitscript"
SCHEMA = "main"

# Load latest version of each script for the project
df = spark.sql(f"""
    SELECT DISTINCT
        project_id,
        script_id,
        episode_number,
        content,
        commit_hash,
        created_at,
        ROW_NUMBER() OVER (
            PARTITION BY script_id ORDER BY created_at DESC
        ) AS rn
    FROM {CATALOG}.{SCHEMA}.script_versions
    WHERE project_id = '{PROJECT_ID}'
""").filter(col("rn") == 1).drop("rn")

print(f"Loaded {df.count()} scripts for project {PROJECT_ID}")

# COMMAND ----------

CHUNK_SIZE = 400  # words

def chunk_text(text: str, size: int = CHUNK_SIZE) -> list[str]:
    words = text.split()
    return [" ".join(words[i:i+size]) for i in range(0, len(words), size - 50)]


@pandas_udf(ArrayType(StringType()))
def chunk_udf(contents: pd.Series) -> pd.Series:
    return contents.apply(lambda t: chunk_text(t or ""))


df_chunked = df.withColumn("chunks", chunk_udf(col("content"))) \
               .select("project_id", "script_id", "episode_number", explode("chunks").alias("chunk_text")) \
               .withColumn("chunk_index", col("chunk_text"))

# COMMAND ----------
# MAGIC %md ### Generate Embeddings via OpenAI

BATCH_SIZE = 100


def embed_batch(texts: list[str], api_key: str) -> list[list[float]]:
    client = openai.OpenAI(api_key=api_key)
    response = client.embeddings.create(model="text-embedding-3-small", input=texts)
    return [item.embedding for item in response.data]


chunks_pd = df_chunked.toPandas()
chunks_pd["embedding"] = None

for i in range(0, len(chunks_pd), BATCH_SIZE):
    batch = chunks_pd["chunk_text"].iloc[i:i+BATCH_SIZE].tolist()
    embeddings = embed_batch(batch, OPENAI_KEY)
    chunks_pd.loc[i:i+len(batch)-1, "embedding"] = embeddings
    print(f"Embedded {min(i+BATCH_SIZE, len(chunks_pd))}/{len(chunks_pd)} chunks")

print(f"Total chunks embedded: {len(chunks_pd)}")

# COMMAND ----------
# MAGIC %md ### Write embeddings to PostgreSQL pgvector

import psycopg2
import json

# Parse JDBC URL to extract connection params (simplified)
conn = psycopg2.connect(PG_JDBC.replace("jdbc:postgresql://", "host=").replace("/gitscript", " dbname=gitscript"))
cur = conn.cursor()

# Delete existing embeddings for this project
cur.execute("DELETE FROM script_embeddings WHERE project_id = %s", (PROJECT_ID,))

# Insert new embeddings
for _, row in chunks_pd.iterrows():
    if row["embedding"] is not None:
        cur.execute(
            """INSERT INTO script_embeddings
               (id, project_id, script_id, episode_number, chunk_index, chunk_text, embedding)
               VALUES (gen_random_uuid(), %s, %s, %s, %s, %s, %s)""",
            (
                PROJECT_ID,
                row["script_id"],
                int(row["episode_number"]),
                0,
                row["chunk_text"],
                row["embedding"],
            )
        )

conn.commit()
cur.close()
conn.close()

print(f"Written {len(chunks_pd)} embeddings to pgvector for project {PROJECT_ID}")
