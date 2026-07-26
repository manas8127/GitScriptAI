"""
ai.py — Legacy model file from initial scaffold.
Conflicting tables (characters, script_embeddings) are now defined in
models/character.py and models/search.py respectively.
This file is kept for import compatibility.
"""
# Re-export from canonical models to avoid breaking any existing imports
from app.models.character import Character  # noqa: F401
from app.models.search import EpisodeChunk as ScriptEmbedding  # noqa: F401
