from fastapi import APIRouter
from sqlalchemy import select
# from .models import *
from UTILS.db_models import User
from UTILS.utils import async_session_maker


router_users = APIRouter(prefix="/api/users", tags=["Работа с пользователями"]) 


@router_users.get("/", summary="Получить всех пользователей")
async def get_all_users():
    async with async_session_maker() as session:
        query = select(User)
        result = await session.execute(query)
        users = result.scalars().all()
        return users