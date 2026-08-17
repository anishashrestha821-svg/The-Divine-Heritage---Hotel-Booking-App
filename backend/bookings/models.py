import os
import uuid
from django.db import models
from django.contrib.auth.models import User
from django.conf import settings
import qrcode
from io import BytesIO
import base64

from rooms.models import Room, Facility


class Booking(models.Model):

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
        ('completed', 'Completed'),
    ]

    PAYMENT_STATUS_CHOICES = [
        ('unpaid', 'Unpaid'),
        ('pending_verification', 'Payment Pending Verification'),
        ('paid', 'Paid'),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )

    room = models.ForeignKey(
        Room,
        on_delete=models.CASCADE
    )

    check_in = models.DateField()

    check_out = models.DateField()

    number_of_guests = models.PositiveIntegerField(default=1)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    payment_status = models.CharField(
        max_length=30,
        choices=PAYMENT_STATUS_CHOICES,
        default='unpaid'
    )

    payment_reference = models.CharField(
        max_length=50,
        blank=True,
        default=''
    )

    qr_code_file = models.CharField(
        max_length=255,
        blank=True,
        default=''
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    facilities = models.ManyToManyField(
        Facility,
        blank=True,
        related_name='bookings'
    )

    def calculate_total_price(self):
        """Room price calculation based strictly on room price per night * nights, not multiplied by guests"""
        total = 0.0
        if self.check_in and self.check_out and self.room:
            nights = (self.check_out - self.check_in).days
            if nights > 0:
                total += float(nights * self.room.price_per_night)
        
        if self.pk:
            for facility in self.facilities.all():
                total += float(facility.price)
        return total

    def generate_and_save_qr_code(self):
        """Generates random QR code for this booking and saves to local file system"""
        total = self.calculate_total_price()
        if not self.payment_reference:
            self.payment_reference = f"DH-PAY-{self.id or uuid.uuid4().hex[:6].upper()}-{uuid.uuid4().hex[:8].upper()}"

        qr_data = (
            f"--- DIVINE HOTEL PAYMENT ---\n"
            f"Booking Ref: #{self.id}\n"
            f"Guest: {self.user.username}\n"
            f"Room: Room {self.room.room_number} ({self.room.room_type})\n"
            f"Stay: {self.check_in} to {self.check_out}\n"
            f"Total Due: NPR {total:.2f}\n"
            f"Txn Ref: {self.payment_reference}\n"
            f"Status: {self.get_payment_status_display()}"
        )

        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_M,
            box_size=8,
            border=3,
        )
        qr.add_data(qr_data)
        qr.make(fit=True)

        img = qr.make_image(fill_color="black", back_color="white")

        # Save to local file system in media/qr_codes/
        media_dir = getattr(settings, 'MEDIA_ROOT', os.path.join(settings.BASE_DIR, 'media'))
        qr_dir = os.path.join(media_dir, 'qr_codes')
        os.makedirs(qr_dir, exist_ok=True)

        filename = f"booking_{self.id}_{uuid.uuid4().hex[:6]}.png"
        filepath = os.path.join(qr_dir, filename)
        img.save(filepath)

        self.qr_code_file = f"qr_codes/{filename}"
        return filepath

    def get_qr_base64(self):
        """Returns base64 data URI of the generated QR code"""
        total = self.calculate_total_price()
        ref = self.payment_reference or f"DH-PAY-{self.id}-{uuid.uuid4().hex[:6].upper()}"
        qr_data = (
            f"DIVINE HOTEL PAYMENT\n"
            f"Booking ID: #{self.id}\n"
            f"Guest: {self.user.username}\n"
            f"Room: {self.room.room_number} ({self.room.room_type})\n"
            f"Stay: {self.check_in} -> {self.check_out}\n"
            f"Amount: Rs. {total:.2f}\n"
            f"Ref: {ref}"
        )
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_M,
            box_size=6,
            border=2,
        )
        qr.add_data(qr_data)
        qr.make(fit=True)
        img = qr.make_image(fill_color="#0f172a", back_color="#ffffff")

        buffer = BytesIO()
        img.save(buffer, format="PNG")
        encoded = base64.b64encode(buffer.getvalue()).decode('utf-8')
        return f"data:image/png;base64,{encoded}"

    def __str__(self):
        return f"{self.user.username} - Room {self.room.room_number}"


class RoomRequest(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
    ]

    CATEGORY_CHOICES = [
        ('maintenance', 'Room Issue / Maintenance'),
        ('housekeeping', 'Housekeeping & Towels'),
        ('plumbing', 'Plumbing / Hot Water'),
        ('air_conditioning', 'AC / Heating Issue'),
        ('room_service', 'Tea & Room Service'),
        ('noise', 'Noise / Disturbance'),
        ('other', 'Other Request'),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='room_requests'
    )
    room_number = models.CharField(max_length=20)
    category = models.CharField(
        max_length=50,
        choices=CATEGORY_CHOICES,
        default='maintenance'
    )
    details = models.TextField()
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )
    staff_notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Request #{self.id} - Room {self.room_number} ({self.status})"