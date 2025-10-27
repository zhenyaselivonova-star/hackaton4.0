from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import timedelta
from app.database import get_db
from app.models import Task, SearchHistory
from app.schemas import SearchRequest, TaskResponse, SearchHistoryResponse
from services.geo import get_coords_from_address, calculate_distance
from services.storage import get_presigned_url
from app.dependencies import get_current_user  # ИЗМЕНИЛ ИМПОРТ

router = APIRouter()

@router.post("/", response_model=List[TaskResponse])
async def search_images(
    request: SearchRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if not request.latitude and not request.address:
        raise HTTPException(status_code=400, detail="Provide coordinates or address")

    if request.address and not request.latitude:
        coords = get_coords_from_address(request.address)
        if coords:
            request.latitude, request.longitude = coords
        else:
            raise HTTPException(status_code=400, detail="Could not geocode address")

    query = db.query(Task).filter(
        Task.user_id == current_user.id,
        Task.status == "completed"
    )

    if request.time_interval_years:
        query = query.filter(
            Task.created_at >= func.now() - timedelta(days=request.time_interval_years * 365)
        )

    if request.source_filter != "all":
        query = query.filter(Task.source == request.source_filter)

    tasks = query.all()
    results = []

    for task in tasks:
        # ЗАМЕНИЛИ геометрию на float поля
        if task.latitude is not None and task.longitude is not None:
            task_lat, task_lon = task.latitude, task.longitude
            dist = calculate_distance((request.latitude, request.longitude), (task_lat, task_lon))

            if request.search_principle == "radius" and dist <= request.radius_km * 1000:
                task.download_url = await get_presigned_url(task.storage_key)
                results.append(task)

    if not results:
        raise HTTPException(status_code=404, detail="No results found")

    results = sorted(results, key=lambda t: t.processed_at or t.created_at, reverse=True)[:5]

    history = SearchHistory(
        query_type="address" if request.address else "coords",
        params=request.dict(),
        results_count=len(results),
        user_id=current_user.id
    )
    db.add(history)
    db.commit()

    return results


@router.get("/history", response_model=List[SearchHistoryResponse])
def get_history(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return db.query(SearchHistory).filter(SearchHistory.user_id == current_user.id).all()