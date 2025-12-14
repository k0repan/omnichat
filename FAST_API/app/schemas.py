from pydantic import BaseModel, Field
from typing import Optional


class OperatorLoginDTO(BaseModel):
    username: str
    password: str


class OperatorDTO(BaseModel):
    id: int
    username: str = Field(default=..., description="Логин оператора")
    full_name: str = Field(default=..., description="Полное имя оператора")
    password_hash: str = Field(default=..., description="Хэшированный пароль")
    max_concurrent_tickets: int = Field(default=..., ge=1, le=20, description="Максимальное кол-во тикетов")
