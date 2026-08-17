from django.contrib import admin
from django.utils.html import format_html
from .models import Booking, RoomRequest
from rooms.admin import ManagerAccessMixin


@admin.register(Booking)
class BookingAdmin(ManagerAccessMixin, admin.ModelAdmin):
    list_display = (
        'id', 'guest_display', 'room_display', 'stay_dates',
        'formatted_total', 'payment_badge', 'status_badge', 'facility_list'
    )
    list_filter = ('status', 'payment_status', 'check_in', 'check_out', 'created_at')
    search_fields = ('user__username', 'room__room_number', 'payment_reference')
    ordering = ('-created_at',)
    list_per_page = 20
    filter_horizontal = ('facilities',)
    readonly_fields = ('created_at',)

    fieldsets = (
        ('Guest & Room', {
            'fields': ('user', 'room', 'number_of_guests'),
        }),
        ('Stay Dates', {
            'fields': ('check_in', 'check_out'),
        }),
        ('Pricing & Facilities', {
            'fields': ('total_price', 'facilities'),
            'description': 'Total price is auto-calculated. Facilities add extra charges on top of the room rate.',
        }),
        ('Payment & Status', {
            'fields': ('status', 'payment_status', 'payment_reference'),
        }),
        ('Metadata', {
            'fields': ('created_at',),
            'classes': ('collapse',),
        }),
    )

    def guest_display(self, obj):
        return format_html(
            '<strong>{}</strong><br><small style="color:#6B7280;">{} guest(s)</small>',
            obj.user.username, obj.number_of_guests
        )
    guest_display.short_description = 'Guest'

    def room_display(self, obj):
        return format_html(
            '<strong>Room {}</strong><br><small style="color:#6B7280;text-transform:capitalize;">{}</small>',
            obj.room.room_number, obj.room.get_room_type_display()
        )
    room_display.short_description = 'Room'

    def stay_dates(self, obj):
        return format_html(
            '{} <span style="color:#9CA3AF;">→</span> {}',
            obj.check_in, obj.check_out
        )
    stay_dates.short_description = 'Stay Period'

    def formatted_total(self, obj):
        return format_html(
            '<strong style="color:#7F1D1D;">रु {}</strong>',
            f'{obj.total_price:,.0f}'
        )
    formatted_total.short_description = 'Total (रु)'
    formatted_total.admin_order_field = 'total_price'

    def payment_badge(self, obj):
        styles = {
            'paid': ('#dcfce7', '#166534', '✓ Paid'),
            'pending_verification': ('#fef3c7', '#92400e', '⏳ Pending Review'),
            'unpaid': ('#fee2e2', '#991b1b', '✗ Unpaid'),
        }
        bg, fg, label = styles.get(obj.payment_status, ('#f3f4f6', '#374151', obj.payment_status))
        return format_html(
            '<span style="background:{};color:{};padding:2px 10px;border-radius:12px;'
            'font-size:11px;font-weight:bold;">{}</span>',
            bg, fg, label
        )
    payment_badge.short_description = 'Payment'

    def status_badge(self, obj):
        styles = {
            'pending': ('#fef3c7', '#92400e', 'Pending'),
            'confirmed': ('#dcfce7', '#166534', '✓ Confirmed'),
            'completed': ('#dbeafe', '#1e40af', '✓ Completed'),
            'cancelled': ('#fee2e2', '#991b1b', '✗ Cancelled'),
        }
        bg, fg, label = styles.get(obj.status, ('#f3f4f6', '#374151', obj.status))
        return format_html(
            '<span style="background:{};color:{};padding:2px 10px;border-radius:12px;'
            'font-size:11px;font-weight:bold;">{}</span>',
            bg, fg, label
        )
    status_badge.short_description = 'Status'

    def facility_list(self, obj):
        facs = obj.facilities.all()
        if not facs:
            return format_html('<span style="color:#9CA3AF;font-size:11px;">None</span>')
        items = ''.join(
            f'<span style="background:#fef3c7;color:#92400e;padding:1px 7px;'
            f'border-radius:10px;font-size:10px;margin-right:3px;">{f.name}</span>'
            for f in facs
        )
        return format_html(items)
    facility_list.short_description = 'Amenities'

    # Admin actions
    actions = ['confirm_bookings', 'cancel_bookings', 'mark_completed']

    @admin.action(description='✓ Confirm selected bookings (mark as Confirmed + Paid)')
    def confirm_bookings(self, request, queryset):
        updated = queryset.update(status='confirmed', payment_status='paid')
        self.message_user(request, f'{updated} booking(s) confirmed.')

    @admin.action(description='✗ Cancel selected bookings')
    def cancel_bookings(self, request, queryset):
        updated = queryset.update(status='cancelled')
        self.message_user(request, f'{updated} booking(s) cancelled.')

    @admin.action(description='✓ Mark selected bookings as Completed')
    def mark_completed(self, request, queryset):
        updated = queryset.update(status='completed')
        self.message_user(request, f'{updated} booking(s) marked as Completed.')


# ─────────────────────────────────────────────
# ROOM REQUEST ADMIN
# ─────────────────────────────────────────────

@admin.register(RoomRequest)
class RoomRequestAdmin(ManagerAccessMixin, admin.ModelAdmin):
    list_display = (
        'id', 'guest_display', 'room_number', 'category_badge',
        'status_badge', 'created_at', 'updated_at',
    )
    list_filter = ('status', 'category', 'created_at')
    search_fields = ('user__username', 'room_number', 'details')
    ordering = ('-created_at',)
    list_per_page = 20
    readonly_fields = ('created_at', 'updated_at')

    fieldsets = (
        ('Request Info', {
            'fields': ('user', 'room_number', 'category', 'details'),
        }),
        ('Status & Response', {
            'fields': ('status', 'staff_notes'),
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )

    def guest_display(self, obj):
        return format_html('<strong>{}</strong>', obj.user.username)
    guest_display.short_description = 'Guest'

    def category_badge(self, obj):
        return format_html(
            '<span style="background:#ede9fe;color:#7c3aed;padding:2px 10px;border-radius:12px;'
            'font-size:11px;font-weight:bold;">{}</span>',
            obj.get_category_display()
        )
    category_badge.short_description = 'Category'

    def status_badge(self, obj):
        styles = {
            'pending': ('#fef3c7', '#92400e', '⏳ Pending'),
            'in_progress': ('#dbeafe', '#1e40af', '🔧 In Progress'),
            'resolved': ('#dcfce7', '#166534', '✓ Resolved'),
        }
        bg, fg, label = styles.get(obj.status, ('#f3f4f6', '#374151', obj.status))
        return format_html(
            '<span style="background:{};color:{};padding:2px 10px;border-radius:12px;'
            'font-size:11px;font-weight:bold;">{}</span>',
            bg, fg, label
        )
    status_badge.short_description = 'Status'

    # Admin actions
    actions = ['mark_in_progress', 'mark_resolved']

    @admin.action(description='🔧 Mark selected requests as In Progress')
    def mark_in_progress(self, request, queryset):
        updated = queryset.update(status='in_progress')
        self.message_user(request, f'{updated} request(s) marked as In Progress.')

    @admin.action(description='✓ Mark selected requests as Resolved')
    def mark_resolved(self, request, queryset):
        updated = queryset.update(status='resolved')
        self.message_user(request, f'{updated} request(s) marked as Resolved.')

