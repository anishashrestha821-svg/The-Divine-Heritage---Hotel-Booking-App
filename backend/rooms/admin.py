from django.contrib import admin
from django.utils.html import format_html
from .models import Room, Facility


# ─────────────────────────────────────────────
# MIXIN: Grant managers full model access
# ─────────────────────────────────────────────

class ManagerAccessMixin:
    """Grants full CRUD access to any active staff user (managers + superadmins)."""

    def has_module_permission(self, request):
        return request.user.is_active and request.user.is_staff

    def has_view_permission(self, request, obj=None):
        return request.user.is_active and request.user.is_staff

    def has_add_permission(self, request):
        return request.user.is_active and request.user.is_staff

    def has_change_permission(self, request, obj=None):
        return request.user.is_active and request.user.is_staff

    def has_delete_permission(self, request, obj=None):
        return request.user.is_active and request.user.is_staff


# ─────────────────────────────────────────────
# FACILITY ADMIN
# ─────────────────────────────────────────────

@admin.register(Facility)
class FacilityAdmin(ManagerAccessMixin, admin.ModelAdmin):
    list_display = ('id', 'name', 'formatted_price', 'usage_count')
    search_fields = ('name',)
    ordering = ('name',)
    list_per_page = 20

    fieldsets = (
        ('Facility Details', {
            'fields': ('name', 'price'),
            'description': (
                'Add a hotel amenity that guests can optionally select when booking a room. '
                'The price will be added on top of the room rate.'
            ),
        }),
    )

    def formatted_price(self, obj):
        return format_html(
            '<span style="color:#7F1D1D; font-weight:bold;">रु {}</span>',
            f'{obj.price:,.2f}'
        )
    formatted_price.short_description = 'Extra Charge (रु)'
    formatted_price.admin_order_field = 'price'

    def usage_count(self, obj):
        count = obj.booking_set.count()
        color = '#16A34A' if count > 0 else '#8C7A6B'
        return format_html(
            '<span style="color:{}; font-weight:bold;">{} booking(s)</span>',
            color, count
        )
    usage_count.short_description = 'Times Booked'


# ─────────────────────────────────────────────
# ROOM ADMIN
# ─────────────────────────────────────────────

@admin.register(Room)
class RoomAdmin(ManagerAccessMixin, admin.ModelAdmin):
    list_display = (
        'room_number', 'room_type_badge', 'formatted_price',
        'capacity_display', 'is_available', 'image_preview'
    )
    list_filter = ('room_type', 'is_available')
    search_fields = ('room_number',)
    ordering = ('room_number',)
    list_per_page = 20
    list_editable = ('is_available',)

    fieldsets = (
        ('Room Identity', {
            'fields': ('room_number', 'room_type'),
        }),
        ('Pricing & Capacity', {
            'fields': ('price_per_night', 'capacity'),
        }),
        ('Status & Image', {
            'fields': ('is_available', 'image_url'),
            'description': (
                'Paste a direct image URL (e.g. from Unsplash) to show a photo for this room. '
                'Leave blank to use the default image.'
            ),
        }),
    )

    def room_type_badge(self, obj):
        colors = {
            'single': ('#1e40af', '#dbeafe'),
            'double': ('#7c3aed', '#ede9fe'),
            'deluxe': ('#92400e', '#fef3c7'),
        }
        fg, bg = colors.get(obj.room_type, ('#374151', '#f3f4f6'))
        return format_html(
            '<span style="background:{};color:{};padding:2px 10px;border-radius:12px;'
            'font-size:11px;font-weight:bold;">{}</span>',
            bg, fg, obj.get_room_type_display()
        )
    room_type_badge.short_description = 'Type'
    room_type_badge.admin_order_field = 'room_type'

    def formatted_price(self, obj):
        return format_html(
            '<strong style="color:#7F1D1D;">रु {}</strong>',
            f'{obj.price_per_night:,.0f}'
        )
    formatted_price.short_description = 'Rate/Night (रु)'
    formatted_price.admin_order_field = 'price_per_night'

    def capacity_display(self, obj):
        icons = '👤' * min(obj.capacity, 5)
        return format_html('{} <small style="color:#6B7280;">({} max)</small>', icons, obj.capacity)
    capacity_display.short_description = 'Capacity'

    def image_preview(self, obj):
        if obj.image_url:
            return format_html(
                '<img src="{}" style="height:40px;width:60px;object-fit:cover;'
                'border-radius:6px;border:1px solid #E2D4C3;" />',
                obj.image_url
            )
        return format_html('<span style="color:#9CA3AF;font-size:11px;">No image</span>')
    image_preview.short_description = 'Photo'

    # Admin actions
    actions = ['mark_available', 'mark_occupied']

    @admin.action(description='✓ Mark selected rooms as Available')
    def mark_available(self, request, queryset):
        updated = queryset.update(is_available=True)
        self.message_user(request, f'{updated} room(s) marked as Available.')

    @admin.action(description='✗ Mark selected rooms as Occupied')
    def mark_occupied(self, request, queryset):
        updated = queryset.update(is_available=False)
        self.message_user(request, f'{updated} room(s) marked as Occupied.')
