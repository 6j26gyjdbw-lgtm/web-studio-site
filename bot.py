import os
import json
import asyncio
import logging
from aiogram import Bot, Dispatcher, F, types
from aiogram.filters import CommandStart
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.types import (
    ReplyKeyboardMarkup,
    KeyboardButton,
    WebAppInfo,
)

# --- SOZLAMALAR ---
# Muhit o'zgaruvchisi orqali yoki qo'shtirnoq ichiga o'z qiymatingizni kiriting:
BOT_TOKEN = os.getenv("BOT_TOKEN", "SIZNING_BOT_TOKENINGIZ")
ADMIN_ID = int(os.getenv("ADMIN_ID", "0"))  # O'zingizning raqamli Telegram ID raqamingiz

# Agar Mini App sahifani HTTPS saytga (masalan GitHub Pages) joylashtirsangiz, shu yerga URL yozing:
MINI_APP_URL = os.getenv("MINI_APP_URL", "")

logging.basicConfig(level=logging.INFO)
bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()


# --- BUYURTMA HOLATLARI (FSM) ---
class OrderForm(StatesGroup):
    service = State()
    name = State()
    contact = State()
    note = State()


# --- TUGMALAR (MENYU) ---
def build_main_menu() -> ReplyKeyboardMarkup:
    rows = []
    if MINI_APP_URL.startswith("https://"):
        rows.append([
            KeyboardButton(
                text="✨ Onlayn Menyu va Vizitka Demo",
                web_app=WebAppInfo(url=MINI_APP_URL),
            )
        ])
    rows.extend([
        [KeyboardButton(text="🌐 Korporativ saytlar"), KeyboardButton(text="💳 Elektron vizitkalar")],
        [KeyboardButton(text="📂 Portfolio (Instagram)"), KeyboardButton(text="📝 Buyurtma berish")],
    ])
    return ReplyKeyboardMarkup(keyboard=rows, resize_keyboard=True)


main_menu = build_main_menu()

services_menu = ReplyKeyboardMarkup(
    keyboard=[
        [KeyboardButton(text="💳 Elektron Vizitka"), KeyboardButton(text="🌐 Korporativ Veb-sayt")],
        [KeyboardButton(text="🚀 Kompleks (Sayt + Vizitka)"), KeyboardButton(text="🔙 Orqaga")],
    ],
    resize_keyboard=True,
)

cancel_menu = ReplyKeyboardMarkup(
    keyboard=[[KeyboardButton(text="🔙 Bekor qilish")]],
    resize_keyboard=True,
)


async def notify_admin(
    service: str,
    name: str,
    contact: str,
    note: str,
    tg_user: types.User,
    source: str = "Telegram Bot",
) -> None:
    if not ADMIN_ID:
        logging.warning("ADMIN_ID kiritilmagan — buyurtma adminga yuborilmadi.")
        return

    username_text = f"@{tg_user.username}" if tg_user.username else "yo'q"
    admin_text = (
        "🔥 <b>Yangi buyurtma (web.studiouz)!</b>\n\n"
        f"📌 <b>Manba:</b> {source}\n"
        f"🛠 <b>Xizmat:</b> {service}\n"
        f"👤 <b>Ism:</b> {name}\n"
        f"💬 <b>Aloqa (@username):</b> {contact}\n"
        f"📝 <b>Izoh:</b> {note or 'yoq'}\n"
        f"🆔 <b>Telegram:</b> {tg_user.full_name} ({username_text}, ID: <code>{tg_user.id}</code>)"
    )
    await bot.send_message(ADMIN_ID, admin_text, parse_mode="HTML")


# --- START ---
@dp.message(CommandStart())
async def cmd_start(message: types.Message, state: FSMContext):
    await state.clear()
    text = (
        f"Assalomu alaykum, <b>{message.from_user.full_name}</b>! 👋\n\n"
        "<b>web.studiouz</b> rasmiy yordamchi botiga xush kelibsiz!\n"
        "Biz 100% onlayn formatda zamonaviy <b>elektron vizitkalar</b> va "
        "<b>korporativ veb-saytlar</b> yaratamiz.\n\n"
        "Kerakli bo'limni tanlang 👇"
    )
    await message.answer(text, reply_markup=main_menu, parse_mode="HTML")


# --- XIZMATLAR HAQIDA ---
@dp.message(F.text == "🌐 Korporativ saytlar")
async def info_corporate(message: types.Message):
    text = (
        "🌐 <b>Elektron Korporativ Veb-saytlar</b>\n\n"
        "Kompaniya va onlayn brendlar uchun zamonaviy veb-sayt:\n"
        "• Mobil va kompyuter ekranlariga 100% mos dizayn\n"
        "• Xizmatlar, mahsulotlar va loyihalar bo'limlari\n"
        "• Onlayn ariza qoldirish va ijtimoiy tarmoqlar integratsiyasi\n\n"
        "⏳ Tayyor bo'lish muddati: <b>5–12 kun</b>\n"
        "Buyurtma uchun <b>«📝 Buyurtma berish»</b> tugmasini bosing."
    )
    await message.answer(text, reply_markup=main_menu, parse_mode="HTML")


@dp.message(F.text == "💳 Elektron vizitkalar")
async def info_vcard(message: types.Message):
    text = (
        "💳 <b>Elektron Vizitkalar (Smart Link)</b>\n\n"
        "Barcha havolalar bitta zamonaviy sahifada:\n"
        "• Instagram, Telegram, TikTok va sayt tugmalari\n"
        "• QR-kod va ma'lumotlarni istalgan vaqtda yangilash imkoniyati\n"
        "• To'liq onlayn jarayon\n\n"
        "⏳ Tayyor bo'lish muddati: <b>1–2 kun</b>"
    )
    await message.answer(text, reply_markup=main_menu, parse_mode="HTML")


@dp.message(F.text == "📂 Portfolio (Instagram)")
async def info_portfolio(message: types.Message):
    text = (
        "📂 <b>web.studiouz Instagram sahifasi:</b>\n\n"
        "Yangi ishlarimiz, vizitka va sayt namunalari hamda menyu bilan "
        "Instagram sahifamizda tanishishingiz mumkin:\n"
        "👉 https://instagram.com/web.studiouz"
    )
    await message.answer(text, reply_markup=main_menu, parse_mode="HTML")


# --- BUYURTMA BERISH (BOSQICHMA-BOSQICH) ---
@dp.message(F.text == "📝 Buyurtma berish")
async def start_order(message: types.Message, state: FSMContext):
    await state.set_state(OrderForm.service)
    await message.answer("Qaysi xizmat turi sizni qiziqtirmoqda?", reply_markup=services_menu)


@dp.message(F.text.in_(["🔙 Orqaga", "🔙 Bekor qilish"]))
async def cancel_order(message: types.Message, state: FSMContext):
    await state.clear()
    await message.answer("Asosiy menyu:", reply_markup=main_menu)


@dp.message(OrderForm.service)
async def process_service(message: types.Message, state: FSMContext):
    await state.update_data(service=message.text)
    await state.set_state(OrderForm.name)
    await message.answer("Ismingizni kiriting:", reply_markup=cancel_menu)


@dp.message(OrderForm.name)
async def process_name(message: types.Message, state: FSMContext):
    await state.update_data(name=message.text.strip())
    await state.set_state(OrderForm.contact)
    default_user = f"@{message.from_user.username}" if message.from_user.username else "@username"
    await message.answer(
        f"Telegram yoki Instagram username kiriting (masalan: {default_user}):",
        reply_markup=cancel_menu,
    )


@dp.message(OrderForm.contact)
async def process_contact(message: types.Message, state: FSMContext):
    await state.update_data(contact=message.text.strip())
    await state.set_state(OrderForm.note)
    await message.answer(
        "Loyiha haqida qisqacha izoh yozing (yoki «yo'q» deb yuboring):",
        reply_markup=cancel_menu,
    )


@dp.message(OrderForm.note)
async def process_note(message: types.Message, state: FSMContext):
    note_text = "" if message.text.strip().lower() in ("yo'q", "yoq", "-") else message.text.strip()
    data = await state.get_data()

    await notify_admin(
        service=data["service"],
        name=data["name"],
        contact=data["contact"],
        note=note_text,
        tg_user=message.from_user,
        source="Bot menyusi",
    )

    await state.clear()
    await message.answer(
        "✅ Rahmat! Buyurtmangiz qabul qilindi.\n"
        "<b>web.studiouz</b> jamoasi tez orada siz bilan bog'lanadi.",
        reply_markup=main_menu,
        parse_mode="HTML",
    )


# --- MINI APP (HTML) DAN KELGAN MA'LUMOTNI QABUL QILISH ---
@dp.message(F.web_app_data)
async def handle_web_app_data(message: types.Message):
    raw_data = message.web_app_data.data
    try:
        payload = json.loads(raw_data)
    except json.JSONDecodeError:
        payload = {"note": raw_data}

    service = str(payload.get("service", "Ko'rsatilmagan"))
    name = str(payload.get("name", message.from_user.full_name))
    contact = str(
        payload.get("contact")
        or (f"@{message.from_user.username}" if message.from_user.username else "ko'rsatilmagan")
    )
    note = str(payload.get("note", ""))

    await notify_admin(
        service=service,
        name=name,
        contact=contact,
        note=note,
        tg_user=message.from_user,
        source="Telegram Mini App (HTML)",
    )

    await message.answer(
        "✅ Arizangiz Mini App orqali qabul qilindi!\n"
        "<b>web.studiouz</b> tez orada aloqaga chiqadi.",
        reply_markup=main_menu,
        parse_mode="HTML",
    )


# --- ISHGA TUSHIRISH ---
async def main():
    if not BOT_TOKEN or BOT_TOKEN == "SIZNING_BOT_TOKENINGIZ":
        raise ValueError("Iltimos, BOT_TOKEN qiymatini kiriting!")
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
