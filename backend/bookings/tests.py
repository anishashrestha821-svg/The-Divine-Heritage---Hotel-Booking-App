from datetime import date, timedelta
from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework.authtoken.models import Token
from rest_framework import status

from rooms.models import Room
from bookings.models import Booking


class BookingsTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='booker', password='password123')
        self.token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')

        self.room = Room.objects.create(
            room_number="301",
            room_type="deluxe",
            price_per_night=200.00,
            capacity=2,
            is_available=True
        )

    def test_create_booking_success(self):
        check_in = date.today() + timedelta(days=2)
        check_out = date.today() + timedelta(days=5)

        response = self.client.post('/api/bookings/', {
            'room': self.room.id,
            'check_in': str(check_in),
            'check_out': str(check_out),
            'number_of_guests': 2
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['hotel_name'], "The Divine Heritage")
        self.assertEqual(response.data['total_price'], "600.00")
        self.assertEqual(response.data['status'], 'pending')

    def test_create_booking_past_date_rejected(self):
        past_check_in = date.today() - timedelta(days=2)
        check_out = date.today() + timedelta(days=2)

        response = self.client.post('/api/bookings/', {
            'room': self.room.id,
            'check_in': str(past_check_in),
            'check_out': str(check_out),
            'number_of_guests': 1
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_create_booking_invalid_checkout_rejected(self):
        check_in = date.today() + timedelta(days=5)
        check_out = date.today() + timedelta(days=3)

        response = self.client.post('/api/bookings/', {
            'room': self.room.id,
            'check_in': str(check_in),
            'check_out': str(check_out),
            'number_of_guests': 1
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_create_booking_capacity_exceeded_rejected(self):
        check_in = date.today() + timedelta(days=2)
        check_out = date.today() + timedelta(days=4)

        response = self.client.post('/api/bookings/', {
            'room': self.room.id,
            'check_in': str(check_in),
            'check_out': str(check_out),
            'number_of_guests': 5  # Capacity is 2
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_create_booking_overlapping_rejected(self):
        check_in = date.today() + timedelta(days=10)
        check_out = date.today() + timedelta(days=15)

        # First booking succeeds
        Booking.objects.create(
            user=self.user,
            room=self.room,
            check_in=check_in,
            check_out=check_out,
            number_of_guests=2,
            status='confirmed'
        )

        # Overlapping booking attempt
        response = self.client.post('/api/bookings/', {
            'room': self.room.id,
            'check_in': str(date.today() + timedelta(days=12)),
            'check_out': str(date.today() + timedelta(days=18)),
            'number_of_guests': 1
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_cancel_booking(self):
        booking = Booking.objects.create(
            user=self.user,
            room=self.room,
            check_in=date.today() + timedelta(days=5),
            check_out=date.today() + timedelta(days=7),
            number_of_guests=1,
            status='pending'
        )
        response = self.client.post(f'/api/bookings/{booking.id}/cancel/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        booking.refresh_from_db()
        self.assertEqual(booking.status, 'cancelled')

