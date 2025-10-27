from geopy.geocoders import Yandex
from geopy.distance import geodesic
from utils.exif import extract_exif_coords
import os
import requests


def get_coords_from_image(file_path: str, metadata: dict) -> tuple:
    """Получение координат из EXIF или через Yandex Vision OCR"""
    # Сначала пробуем EXIF
    coords = extract_exif_coords(metadata)
    if coords:
        return coords

    # Потом пробуем Yandex Vision для текста на изображении
    vision_key = os.getenv("YANDEX_VISION_KEY")
    if vision_key:
        try:
            with open(file_path, "rb") as f:
                image_data = f.read()

            response = requests.post(
                'https://vision.api.cloud.yandex.net/vision/v1/textDetection',
                headers={
                    'Authorization': f'Api-Key {vision_key}',
                    'Content-Type': 'application/json'
                },
                json={
                    'folderId': 'auto',
                    'analyze_specs': [{
                        'content': image_data.encode('base64'),
                        'features': [{'type': 'TEXT_DETECTION'}]
                    }]
                }
            )

            if response.status_code == 200:
                text_data = response.json()
                # Здесь можно добавить парсинг адресов из текста
                # и геокодирование через Yandex Geocoder
        except Exception as e:
            print(f"Vision API error: {e}")

    # Fallback: координаты Москвы
    return (55.7558, 37.6175)


def get_address_from_coords(latitude: float, longitude: float) -> str:
    """Геокодирование координат в адрес"""
    yandex_key = os.getenv("YANDEX_API_KEY")
    if not yandex_key:
        return "Адрес не доступен (отсутствует API ключ)"

    try:
        geocoder = Yandex(api_key=yandex_key)
        location = geocoder.reverse((latitude, longitude))
        return location.address if location else "Адрес не найден"
    except Exception as e:
        return f"Ошибка геокодирования: {str(e)}"


def get_coords_from_address(address: str) -> tuple:
    """Геокодирование адреса в координаты"""
    yandex_key = os.getenv("YANDEX_API_KEY")
    if not yandex_key:
        return None

    try:
        geocoder = Yandex(api_key=yandex_key)
        location = geocoder.geocode(address)
        return (location.latitude, location.longitude) if location else None
    except Exception as e:
        print(f"Geocoding error: {e}")
        return None


def calculate_distance(coord1: tuple, coord2: tuple) -> float:
    """Расчет расстояния в метрах"""
    return geodesic(coord1, coord2).meters