from pydantic import BaseModel, Field
from typing import Literal, Optional
from datetime import datetime, timezone
from uuid import UUID, uuid4

#each node will be an instance of this protocol
class StateNode(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    # a node can only be one of these types
    type: Literal[
        "goal",
        "decision",
        "constraint",
        "preference",
        "rejected_path",
        "assumption",
        "artifact",
        "task",
        "open_question",
        "handoff_instruction",
    ]
    content: str
    source: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

#each edge will be in between nodes and describe relationship
#for future: just these relationships sound too limited and basic, may need more complex relationships + context
# as well as short reasoning explanation of why this relationship is true
class StateEdge(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    from_id: UUID
    to_id: UUID
    relationship: Literal[
        "supports",
        "depends_on",
        "contradicts",
        "refines",
        "motivates",
        "blocks",
        "replaces",
    ]
    created_at: datetime = Field(default_factory=datetime.utcnow)


#this is the main "packet" or graph that will be sent between models to see reasoning process
#this is also how things like checkpointing and shit will work
class ContextPacket(BaseModel):
    protocol_version: str = "0.1"
    created_at: datetime Field(default_factory=lambda: datetime.now(timezone.utc))
    nodes: list[StateNode]
    edges: list[StateEdge]

#this class will be used to see changes between one state and another. More for logging and similar to git commit messages
#in other words, it's a change that happened during a single interaction/update
class DeltaPacket(BaseModel):
    protocol_version: str = "0.1"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    new_nodes: list[StateNode] = []
    new_edges: list[StateEdge] = []
    reason: Optional[str] = None
