from django.urls import path
from .views import (
    BookingListCreateView,
    BookingDetailView,
    RoomRequestListCreateView,
    RoomRequestDetailView
)



urlpatterns = [
    path(
        '',
        BookingListCreateView.as_view(),
        name='booking-list-create'
    ),
    path(
        '<int:pk>/',
        BookingDetailView.as_view(),
        name='booking-detail'
    ),
    path(
        '<int:pk>/cancel/',
        BookingDetailView.as_view(),
        name='booking-cancel'
    ),
    path(
        '<int:pk>/mark-paid/',
        BookingDetailView.as_view(),
        name='booking-mark-paid'
    ),
    path(
        '<int:pk>/approve-payment/',
        BookingDetailView.as_view(),
        name='booking-approve-payment'
    ),
    path(
        'requests/',
        RoomRequestListCreateView.as_view(),
        name='room-request-list-create'
    ),
    path(
        'requests/<int:pk>/',
        RoomRequestDetailView.as_view(),
        name='room-request-detail'
    ),
]