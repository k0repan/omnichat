from aiogram import Router, F
from aiogram.filters import CommandStart, Command
from aiogram.types import Message, CallbackQuery
from keyboards import open_menu_call


inline_router = Router()

# КОННЕКТ С ОПЕРАТОРОМ
@inline_router.callback_query(F.data.startswith("/"))
async def process_inline_keyboard(call: CallbackQuery):
    await open_menu_call(call, call.data)


@inline_router.callback_query(F.data == "connect_operator")
async def handler_connect_operator(call: CallbackQuery):
    pass


@inline_router.callback_query(F.data == "custom_problem")
async def handler_custom_problem(call: CallbackQuery):
    pass

# ПРОБЛЕМА С ИНТЕРНЕТОМ
@inline_router.callback_query(F.data == "report_no_internet")
async def handler_report_no_internet(call: CallbackQuery):
    pass


@inline_router.callback_query(F.data == "report_slow_speed")
async def handler_report_slow_speed(call: CallbackQuery):
    pass


@inline_router.callback_query(F.data == "report_wifi_issue")
async def handler_report_wifi_issue(call: CallbackQuery):
    pass

# ПРОБЛЕМА С ТВ
@inline_router.callback_query(F.data == "report_no_tv_signal")
async def handler_report_no_tv_signal(call: CallbackQuery):
    pass


@inline_router.callback_query(F.data == "report_channels_issue")
async def handler_report_channels_issue(call: CallbackQuery):
    pass


@inline_router.callback_query(F.data == "report_settop_box_issue")
async def handler_report_settop_box_issue(call: CallbackQuery):
    pass

# ПРОБЛЕМА С ОБОРУДОВАНИЕМ
@inline_router.callback_query(F.data == "restart_router")
async def handler_restart_router(call: CallbackQuery):
    pass


@inline_router.callback_query(F.data == "upgrade_router")
async def handler_upgrade_router(call: CallbackQuery):
    pass


@inline_router.callback_query(F.data == "rent_settop_box")
async def handler_rent_settop_box(call: CallbackQuery):
    pass


@inline_router.callback_query(F.data == "rent_voip_device")
async def handler_rent_voip_device(call: CallbackQuery):
    pass

# ПРОВЕРКА УСЛУГ
@inline_router.callback_query(F.data == "check_internet_status")
async def handler_check_internet_status(call: CallbackQuery):
    pass


@inline_router.callback_query(F.data == "check_tv_status")
async def handler_check_tv_status(call: CallbackQuery):
    pass


@inline_router.callback_query(F.data == "check_bills")
async def handler_check_bills(call: CallbackQuery):
    pass

# ЛИЧНЫЙ КАБИНЕТ
@inline_router.callback_query(F.data == "get_user_profile")
async def handler_get_user_profile(call: CallbackQuery):
    pass


@inline_router.callback_query(F.data == "get_user_services")
async def handler_get_user_services(call: CallbackQuery):
    pass


@inline_router.callback_query(F.data == "get_balance")
async def handler_get_balance(call: CallbackQuery):
    pass