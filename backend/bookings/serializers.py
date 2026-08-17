from datetime import date
from rest_framework import serializers

from .models import Booking
from rooms.serializers import RoomSerializer, FacilitySerializer


class BookingSerializer(serializers.ModelSerializer):
    guest_username = serializers.CharField(source='user.username', read_only=True)
    guest_email = serializers.CharField(source='user.email', read_only=True)
    room_details = RoomSerializer(source='room', read_only=True)
    facility_details = FacilitySerializer(source='facilities', many=True, read_only=True)
    hotel_name = serializers.CharField(default="The Divine Heritage", read_only=True)
    hotel_location = serializers.CharField(default="Patan Heritage Corridor, Lalitpur, Nepal", read_only=True)
    room_number = serializers.CharField(source='room.room_number', read_only=True)
    room_type = serializers.CharField(source='room.room_type', read_only=True)
    price_per_night = serializers.DecimalField(
        source='room.price_per_night',
        max_digits=10,
        decimal_places=2,
        read_only=True
    )
    total_price = serializers.SerializerMethodField()
    nights = serializers.SerializerMethodField()
    qr_code_base64 = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = [
            'id',
            'user',
            'guest_username',
            'guest_email',
            'room',
            'room_details',
            'facilities',
            'facility_details',
            'hotel_name',
            'hotel_location',
            'room_number',
            'room_type',
            'price_per_night',
            'nights',
            'total_price',
            'check_in',
            'check_out',
            'number_of_guests',
            'status',
            'payment_status',
            'payment_reference',
            'qr_code_file',
            'qr_code_base64',
            'created_at'
        ]

        read_only_fields = [
            'user',
            'created_at',
            'payment_reference',
            'qr_code_file',
        ]

    def get_nights(self, obj):
        if obj.check_in and obj.check_out:
            d = (obj.check_out - obj.check_in).days
            return d if d > 0 else 1
        return 1

    def get_total_price(self, obj):
        # Room price strictly based on nights * room.price_per_night, independent of guest count
        return f"{obj.calculate_total_price():.2f}"

    def get_qr_code_base64(self, obj):
        try:
            return obj.get_qr_base64()
        except Exception as e:
            return ""

    def validate(self, attrs):
        room = attrs.get('room') or (self.instance.room if self.instance else None)
        check_in = attrs.get('check_in') or (self.instance.check_in if self.instance else None)
        check_out = attrs.get('check_out') or (self.instance.check_out if self.instance else None)
        number_of_guests = attrs.get('number_of_guests') or (self.instance.number_of_guests if self.instance else 1)

        if not check_in or not check_out:
            raise serializers.ValidationError("Both check-in and check-out dates are required.")

        today = date.today()
        # Allow checking in today or later for new bookings
        if not self.instance and check_in < today:
            raise serializers.ValidationError({"check_in": "Check-in date cannot be in the past."})

        if check_out <= check_in:
            raise serializers.ValidationError({"check_out": "Check-out date must be after check-in date."})

        if number_of_guests <= 0:
            raise serializers.ValidationError({"number_of_guests": "Number of guests must be at least 1."})

        if room:
            if not room.is_available:
                raise serializers.ValidationError({"room": "This room is currently marked as unavailable."})

            if number_of_guests > room.capacity:
                raise serializers.ValidationError({
                    "number_of_guests": f"Selected room capacity is {room.capacity}. Cannot accommodate {number_of_guests} guests."
                })

            # Check for overlapping bookings
            overlapping = Booking.objects.filter(
                room=room,
                status__in=['pending', 'confirmed'],
                check_in__lt=check_out,
                check_out__gt=check_in
            )
            if self.instance:
                overlapping = overlapping.exclude(pk=self.instance.pk)

            if overlapping.exists():
                raise serializers.ValidationError("This room is already booked for the selected date range.")

        return attrs


class RoomRequestSerializer(serializers.ModelSerializer):
    guest_username = serializers.CharField(source='user.username', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)

    class Meta:
        from .models import RoomRequest
        model = RoomRequest
        fields = [
            'id',
            'user',
            'guest_username',
            'room_number',
            'category',
            'category_display',
            'details',
            'status',
            'staff_notes',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['user', 'created_at', 'updated_at']