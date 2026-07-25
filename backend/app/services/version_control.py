"""
Version control service: diffs, commit hash generation, branch merges.
"""
import hashlib
import difflib
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.schemas.project import CommitRead


def make_commit_hash(content: str) -> str:
    """SHA-1 style hash of content (deterministic for demo)."""
    return hashlib.sha1(content.encode()).hexdigest()


def compute_diff(old_content: str, new_content: str) -> dict:
    """Produce a unified diff between two script strings."""
    old_lines = old_content.splitlines(keepends=True)
    new_lines = new_content.splitlines(keepends=True)

    hunks = []
    additions = 0
    deletions = 0

    for group in difflib.SequenceMatcher(None, old_lines, new_lines).get_grouped_opcodes(3):
        hunk_lines = []
        first, last = group[0], group[-1]
        header = f"@@ -{first[1]+1},{last[2]-first[1]} +{first[3]+1},{last[4]-first[3]} @@"
        for tag, i1, i2, j1, j2 in group:
            if tag == "equal":
                for line in old_lines[i1:i2]:
                    hunk_lines.append({"type": "context", "content": line.rstrip(), "lineNumber": i1})
            if tag in ("replace", "delete"):
                for n, line in enumerate(old_lines[i1:i2]):
                    hunk_lines.append({"type": "deletion", "content": line.rstrip(), "lineNumber": i1 + n})
                    deletions += 1
            if tag in ("replace", "insert"):
                for n, line in enumerate(new_lines[j1:j2]):
                    hunk_lines.append({"type": "addition", "content": line.rstrip(), "lineNumber": j1 + n})
                    additions += 1
        hunks.append({"header": header, "lines": hunk_lines})

    return {"additions": additions, "deletions": deletions, "hunks": hunks}


async def merge_branches(
    db: AsyncSession,
    source_branch_id: str,
    target_branch_id: str,
    user_id: str,
) -> None:
    """
    Simple fast-forward merge for demo: copies source branch head commit
    to target branch. Real merge conflict resolution is out of scope for MVP.
    """
    from app.models.script import Branch, Script, Commit

    source_result = await db.execute(select(Branch).where(Branch.id == source_branch_id))
    target_result = await db.execute(select(Branch).where(Branch.id == target_branch_id))
    source = source_result.scalar_one_or_none()
    target = target_result.scalar_one_or_none()

    if not source or not target:
        return

    # Copy the head commit hash to target
    target.head_commit_hash = source.head_commit_hash
    await db.commit()
