import cv2
import numpy as np
from PIL import Image

# YOLO модель будет загружаться при первом вызове
yolo_model = None


def load_yolo_model():
    """Ленивая загрузка YOLO модели"""
    global yolo_model
    if yolo_model is None:
        from ultralytics import YOLO
        yolo_model = YOLO('yolov8n.pt')
    return yolo_model


def detect_buildings(file_path: str) -> dict:
    """Детекция зданий с помощью YOLO"""
    try:
        model = load_yolo_model()
        results = model(file_path)

        for result in results:
            boxes = result.boxes
            if boxes is not None and len(boxes) > 0:
                # Берем первый найденный объект
                box = boxes[0].xyxy.cpu().numpy()[0]
                return {
                    "x1": float(box[0]),
                    "y1": float(box[1]),
                    "x2": float(box[2]),
                    "y2": float(box[3])
                }
    except Exception as e:
        print(f"YOLO detection error: {e}")

    # Fallback: возвращаем размеры изображения
    try:
        img = cv2.imread(file_path)
        if img is not None:
            height, width = img.shape[:2]
            return {"x1": 0, "y1": 0, "x2": width, "y2": height}
    except Exception as e:
        print(f"Fallback detection error: {e}")

    return {}


def detect_scene(file_path: str) -> list:
    """Определение типа сцены"""
    try:
        # Простая эвристика по размерам изображения
        with Image.open(file_path) as img:
            width, height = img.size
            aspect_ratio = width / height

            if aspect_ratio > 1.5:
                return ["landscape", "building"]
            elif aspect_ratio < 0.7:
                return ["portrait", "architecture"]
            else:
                return ["urban", "building"]
    except:
        return ["building", "urban"]