import exifread


def extract_metadata(file_path: str) -> dict:
    """Извлечение EXIF метаданных"""
    try:
        with open(file_path, "rb") as f:
            tags = exifread.process_file(f, details=False)
        return {str(k): str(v) for k, v in tags.items()}
    except Exception as e:
        return {"error": str(e)}


def extract_exif_coords(metadata: dict) -> tuple:
    """Извлечение координат из EXIF данных"""
    try:
        if 'GPS GPSLatitude' in metadata and 'GPS GPSLongitude' in metadata:
            def parse_dms(dms_str):
                """Парсинг координат в формате градусы/минуты/секунды"""
                parts = dms_str.strip('[]').split(', ')
                degrees = float(parts[0])
                minutes = float(parts[1])
                seconds = float(parts[2])
                return degrees + minutes / 60 + seconds / 3600

            lat = parse_dms(metadata['GPS GPSLatitude'])
            lon = parse_dms(metadata['GPS GPSLongitude'])

            # Учитываем полушарие
            if 'GPS GPSLatitudeRef' in metadata and metadata['GPS GPSLatitudeRef'] == 'S':
                lat = -lat
            if 'GPS GPSLongitudeRef' in metadata and metadata['GPS GPSLongitudeRef'] == 'W':
                lon = -lon

            return (lat, lon)
    except Exception as e:
        print(f"EXIF coord parsing error: {e}")

    return None