from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from .models import Room


class RoomsTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.room1 = Room.objects.create(
            room_number="101",
            room_type="deluxe",
            price_per_night=150.00,
            capacity=2,
            is_available=True
        )
        self.room2 = Room.objects.create(
            room_number="201",
            room_type="single",
            price_per_night=80.00,
            capacity=1,
            is_available=False
        )

    def test_list_rooms(self):
        response = self.client.get('/api/rooms/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)

    def test_filter_rooms_by_availability(self):
        response = self.client.get('/api/rooms/?is_available=true')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['room_number'], "101")

    def test_filter_rooms_by_type(self):
        response = self.client.get('/api/rooms/?room_type=single')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['room_number'], "201")

    def test_create_room(self):
        payload = {
            'room_number': '301',
            'room_type': 'double',
            'price_per_night': 120.00,
            'capacity': 2,
            'is_available': True
        }
        response = self.client.post('/api/rooms/', payload)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['room_number'], '301')
        self.assertTrue(Room.objects.filter(room_number='301').exists())

    def test_update_room(self):
        response = self.client.patch(f'/api/rooms/{self.room1.id}/', {'price_per_night': 175.00})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.room1.refresh_from_db()
        self.assertEqual(float(self.room1.price_per_night), 175.00)

    def test_delete_room(self):
        response = self.client.delete(f'/api/rooms/{self.room2.id}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Room.objects.filter(id=self.room2.id).exists())
