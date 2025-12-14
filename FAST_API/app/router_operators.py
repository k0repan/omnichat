from fastapi import APIRouter, HTTPException, Query, status, Form, Response
from sqlalchemy import select, and_
from UTILS.db_models import Operator
from UTILS.utils import async_session_maker
from typing import Dict, Any, Optional
from urllib.parse import unquote
from .schemas import *
from logging import info
from passlib.context import CryptContext


router_operators = APIRouter(prefix="/api/operators", tags=["Работа с операторами"])
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def get_password_hash(password: str) -> str:
    """Хеширование пароля"""
    return pwd_context.hash(password)


@router_operators.post("/login")
async def login_operator(
    operator_dto: OperatorLoginDTO
):
    async with async_session_maker() as session:
        result = await session.execute(
            select(Operator).where(Operator.username == operator_dto.username)
        )
        operator = result.scalar_one_or_none()
        
        if not operator:
            return None
        
        if not get_password_hash(operator_dto.password) == operator.password_hash:
            return None
        
        info(f"DB: {operator.password_hash}")
        info(f"Form: {operator_dto.password}")
        
        return operator_dto
        

@router_operators.get("/register/url", response_model=Dict[str, Any])
async def register_operator_via_url(
    username: str = Query(..., description="Логин оператора"),
    password: str = Query(..., description="Пароль оператора"),
    full_name: str = Query(..., description="Полное имя оператора"),
    max_tickets: Optional[int] = Query(
        5, 
        ge=1, 
        le=20, 
        description="Максимальное количество одновременных тикетов"
    )
):
    async with async_session_maker() as session:
        username = unquote(username)
        password = unquote(password) 
        full_name = unquote(full_name)

        stmt = select(Operator).where(Operator.username == username)
        result = await session.execute(stmt)
        existing_operator = result.scalar_one_or_none()
        
        if existing_operator:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Operator with username '{username}' already exists"
            )

        password_hash = get_password_hash(password)
        new_operator = Operator(
            username=username,
            full_name=full_name,
            password_hash=str(password_hash),
            max_concurrent_tickets=max_tickets
        )

        session.add(new_operator)
        await session.commit()
        await session.refresh(new_operator)

        return {
            "status": "success",
            "message": "Operator registered successfully via URL",
            "warning": "GET method is not secure for registration. Use POST method for production.",
            "operator": {
                "id": new_operator.id,
                "username": new_operator.username,
                "full_name": new_operator.full_name,
                "password": password,
                "password_hash": password_hash,
                "max_concurrent_tickets": new_operator.max_concurrent_tickets,
                "created_at": new_operator.created_at.isoformat() if new_operator.created_at else None
            },
            "usage_note": "Use /operators/login endpoint to authenticate"
        }
