from rest_framework import serializers
from .models import Room, Facility


class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = [
            'id',
            'room_number',
            'room_type',
            'price_per_night',
            'capacity',
            'is_available',
            'image_url'
        ]

class FacilitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Facility
        fields = ['id', 'name', 'price']
