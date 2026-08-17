from django.db import models


class Room(models.Model):

    ROOM_TYPES = [
        ('single', 'Single'),
        ('double', 'Double'),
        ('deluxe', 'Deluxe'),
    ]

    room_number = models.CharField(max_length=10, unique=True)

    room_type = models.CharField(
        max_length=20,
        choices=ROOM_TYPES
    )

    price_per_night = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    capacity = models.PositiveIntegerField()

    is_available = models.BooleanField(default=True)

    image_url = models.TextField(blank=True, default='')

    def __str__(self):
        return f"Room {self.room_number} ({self.get_room_type_display()})"


class Facility(models.Model):
    name = models.CharField(max_length=100)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)

    def __str__(self):
        return f"{self.name} - Rs {self.price}"
