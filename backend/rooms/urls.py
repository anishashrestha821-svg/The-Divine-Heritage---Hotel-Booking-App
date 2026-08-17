from django.urls import path
from .views import (
    RoomListCreateView,
    RoomDetailView,
    FacilityListCreateView
)


urlpatterns = [
    path(
        'rooms/',
        RoomListCreateView.as_view(),
        name='room-list-create'
    ),
    path(
        'rooms/<int:pk>/',
        RoomDetailView.as_view(),
        name='room-detail'
    ),
    path(
        'facilities/',
        FacilityListCreateView.as_view(),
        name='facility-list-create'
    ),
]
