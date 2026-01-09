from pydantic import BaseModel
from typing import List,Optional


class Dataset(BaseModel):
    label: str
    data: List[float]

class ChartResponse(BaseModel):
    labels: List[str]
    datasets: List[Dataset]


class LoginRequest(BaseModel):
    email: str
    password: str