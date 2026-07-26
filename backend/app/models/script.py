"""
script.py — Legacy model file from initial scaffold.
Conflicting tables (branches, commits) are now defined in models/story.py.
This file is kept for import compatibility but defers to the new models.
"""
# Re-export from canonical models to avoid breaking any existing imports
from app.models.story import Branch, Commit  # noqa: F401


class Script:
    """Placeholder — scripts are now episodes in the story model."""
    pass
