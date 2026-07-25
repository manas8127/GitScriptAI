from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class ProjectCreate(BaseModel):
    name: str
    description: str = ""
    genre: str = ""


class ProjectRead(BaseModel):
    id: str
    name: str
    description: str
    genre: str
    owner_id: str
    default_branch: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class BranchCreate(BaseModel):
    name: str
    description: Optional[str] = None
    base_branch_id: Optional[str] = None


class BranchRead(BaseModel):
    id: str
    project_id: str
    name: str
    description: Optional[str]
    created_by_user_id: str
    head_commit_hash: str
    is_default: bool
    is_protected: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class ScriptCreate(BaseModel):
    title: str
    episode_number: int = 1
    branch_id: str
    content: str = ""


class ScriptUpdate(BaseModel):
    content: Optional[str] = None
    title: Optional[str] = None
    status: Optional[str] = None


class ScriptRead(BaseModel):
    id: str
    project_id: str
    branch_id: str
    title: str
    episode_number: int
    content: str
    commit_hash: str
    word_count: int
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CommitCreate(BaseModel):
    message: str
    script_id: str


class CommitRead(BaseModel):
    hash: str
    branch_id: str
    script_id: str
    message: str
    author_id: str
    parent_hash: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


class MergeRequestCreate(BaseModel):
    title: str
    description: str = ""
    source_branch_id: str
    target_branch_id: str


class MergeRequestRead(BaseModel):
    id: str
    project_id: str
    title: str
    description: str
    source_branch_id: str
    target_branch_id: str
    author_id: str
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
