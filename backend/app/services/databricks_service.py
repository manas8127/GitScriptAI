"""
Databricks Delta Lake integration.
Persists every script commit as a row in a Delta table for immutable versioning history.
Used for: rollback, time-travel queries, analytics over writing patterns.
"""
from typing import Optional
try:
    from databricks.sdk import WorkspaceClient
    from databricks.sdk.service.catalog import TableInfo
    HAS_DATABRICKS = True
except ImportError:
    HAS_DATABRICKS = False

from app.core.config import settings


def _get_client() -> Optional[object]:
    if not HAS_DATABRICKS or not settings.DATABRICKS_HOST:
        return None
    return WorkspaceClient(
        host=settings.DATABRICKS_HOST,
        token=settings.DATABRICKS_TOKEN,
    )


async def save_commit_to_delta(project_id: str, commit, content: str) -> None:
    """
    Append a commit record to the Delta Lake script_versions table.
    Table schema: project_id, script_id, commit_hash, message, author_id, content, created_at
    Falls back to no-op if Databricks is not configured (local dev).
    """
    client = _get_client()
    if not client:
        # Graceful degradation: log and skip
        print(f"[Databricks] Skipped (not configured): commit {commit.hash[:7]}")
        return

    try:
        client.statement_execution.execute_statement(
            warehouse_id=settings.DATABRICKS_WAREHOUSE_ID if hasattr(settings, "DATABRICKS_WAREHOUSE_ID") else "",
            statement=f"""
                INSERT INTO {settings.DATABRICKS_CATALOG}.{settings.DATABRICKS_SCHEMA}.script_versions
                VALUES (
                    '{project_id}',
                    '{commit.script_id}',
                    '{commit.hash}',
                    '{commit.message.replace("'", "''")}',
                    '{commit.author_id}',
                    '{content[:50000].replace("'", "''")}',
                    current_timestamp()
                )
            """,
        )
    except Exception as e:
        print(f"[Databricks] Write failed: {e}")


async def get_script_history_from_delta(project_id: str, script_id: str) -> list:
    """
    Query Delta Lake for the full commit history of a script.
    Enables time-travel rollback beyond what PostgreSQL stores.
    """
    client = _get_client()
    if not client:
        return []

    try:
        result = client.statement_execution.execute_statement(
            warehouse_id="",
            statement=f"""
                SELECT commit_hash, message, author_id, created_at
                FROM {settings.DATABRICKS_CATALOG}.{settings.DATABRICKS_SCHEMA}.script_versions
                WHERE project_id = '{project_id}' AND script_id = '{script_id}'
                ORDER BY created_at DESC
                LIMIT 100
            """,
        )
        rows = result.result.data_array or []
        return [
            {"hash": r[0], "message": r[1], "author_id": r[2], "created_at": r[3]}
            for r in rows
        ]
    except Exception as e:
        print(f"[Databricks] Query failed: {e}")
        return []
