# Databricks notebook source
# Title: GitScript AI – Delta Lake Setup
# This notebook initializes the Delta Lake tables used by GitScript AI
# Run once to bootstrap the Databricks catalog/schema/tables

# COMMAND ----------
# MAGIC %md
# MAGIC ## GitScript AI – Databricks Delta Lake Setup
# MAGIC
# MAGIC This notebook creates the catalog, schema, and Delta tables for:
# MAGIC - `script_versions`: Immutable commit history (time-travel enabled)
# MAGIC - `embedding_index`: Pre-computed embedding metadata for analytics
# MAGIC - `usage_analytics`: Write session analytics per creator

# COMMAND ----------

CATALOG = "gitscript"
SCHEMA = "main"

spark.sql(f"CREATE CATALOG IF NOT EXISTS {CATALOG}")
spark.sql(f"USE CATALOG {CATALOG}")
spark.sql(f"CREATE SCHEMA IF NOT EXISTS {SCHEMA}")
spark.sql(f"USE SCHEMA {SCHEMA}")

print(f"Using {CATALOG}.{SCHEMA}")

# COMMAND ----------
# MAGIC %md ## Table: script_versions

# COMMAND ----------

spark.sql("""
CREATE TABLE IF NOT EXISTS script_versions (
    project_id      STRING NOT NULL,
    script_id       STRING NOT NULL,
    commit_hash     STRING NOT NULL,
    branch_id       STRING NOT NULL,
    message         STRING,
    author_id       STRING NOT NULL,
    content         STRING,
    word_count      INT,
    episode_number  INT,
    created_at      TIMESTAMP NOT NULL
)
USING DELTA
PARTITIONED BY (project_id)
TBLPROPERTIES (
    'delta.enableChangeDataFeed' = 'true',
    'delta.autoOptimize.optimizeWrite' = 'true',
    'delta.autoOptimize.autoCompact' = 'true'
)
COMMENT 'Immutable Git-style commit history for all scripts. Supports time-travel queries.'
""")

print("Created script_versions table")

# COMMAND ----------
# MAGIC %md ## Table: usage_analytics

# COMMAND ----------

spark.sql("""
CREATE TABLE IF NOT EXISTS usage_analytics (
    project_id      STRING NOT NULL,
    user_id         STRING NOT NULL,
    session_date    DATE NOT NULL,
    words_written   INT DEFAULT 0,
    commits_made    INT DEFAULT 0,
    ai_reviews_run  INT DEFAULT 0,
    assets_generated INT DEFAULT 0,
    session_minutes  INT DEFAULT 0,
    created_at      TIMESTAMP NOT NULL
)
USING DELTA
PARTITIONED BY (session_date)
TBLPROPERTIES ('delta.enableChangeDataFeed' = 'true')
COMMENT 'Daily creator productivity analytics per project/user.'
""")

print("Created usage_analytics table")

# COMMAND ----------
# MAGIC %md ## Enable Delta Change Data Feed for downstream streaming

spark.sql("ALTER TABLE script_versions SET TBLPROPERTIES ('delta.enableChangeDataFeed' = 'true')")

print("Setup complete. Tables ready.")
