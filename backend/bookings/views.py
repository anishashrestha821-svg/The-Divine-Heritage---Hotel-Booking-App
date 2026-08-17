from django.db.models import Q
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from .models import Booking
from .serializers import BookingSerializer


class BookingListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        mine_only = request.query_params.get('mine', '').lower() in ['true', '1']

        if request.user.is_staff and not mine_only:
            queryset = Booking.objects.all().select_related('room', 'user').order_by('-created_at')

            status_filter = request.query_params.get('status')
            if status_filter:
                queryset = queryset.filter(status=status_filter)

            search = request.query_params.get('search')
            if search:
                queryset = queryset.filter(
                    Q(user__username__icontains=search) |
                    Q(user__email__icontains=search) |
                    Q(room__room_number__icontains=search)
                )
        else:
            queryset = Booking.objects.filter(
                user=request.user
            ).select_related('room', 'user').order_by('-created_at')

        serializer = BookingSerializer(
            queryset,
            many=True
        )

        return Response(serializer.data)

    def post(self, request):
        serializer = BookingSerializer(
            data=request.data
        )

        if serializer.is_valid():
            booking = serializer.save(
                user=request.user
            )
            # Generate and save QR code locally
            try:
                booking.generate_and_save_qr_code()
                booking.save()
            except Exception as e:
                print("QR generation error:", e)

            res_serializer = BookingSerializer(booking)
            return Response(
                res_serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class BookingDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, user):
        try:
            if user.is_staff:
                return Booking.objects.select_related('room', 'user').get(pk=pk)
            return Booking.objects.select_related('room', 'user').get(pk=pk, user=user)
        except Booking.DoesNotExist:
            return None

    def get(self, request, pk):
        booking = self.get_object(pk, request.user)
        if not booking:
            return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = BookingSerializer(booking)
        return Response(serializer.data)

    def patch(self, request, pk):
        booking = self.get_object(pk, request.user)
        if not booking:
            return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

        new_status = request.data.get('status')
        new_payment_status = request.data.get('payment_status')

        if new_status:
            valid_statuses = [s[0] for s in Booking.STATUS_CHOICES]
            if new_status not in valid_statuses:
                return Response({'error': f'Invalid status. Allowed values: {valid_statuses}'}, status=status.HTTP_400_BAD_REQUEST)
            booking.status = new_status
            if new_status == 'confirmed' and request.user.is_staff:
                booking.payment_status = 'paid'

        if new_payment_status:
            valid_payment_statuses = [s[0] for s in Booking.PAYMENT_STATUS_CHOICES]
            if new_payment_status not in valid_payment_statuses:
                return Response({'error': f'Invalid payment status. Allowed values: {valid_payment_statuses}'}, status=status.HTTP_400_BAD_REQUEST)
            booking.payment_status = new_payment_status

        booking.save()
        serializer = BookingSerializer(booking)
        return Response(serializer.data)

    def post(self, request, pk):
        # Support cancel, mark-paid, or approve-payment
        booking = self.get_object(pk, request.user)
        if not booking:
            return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

        action = request.data.get('action') or request.path.rstrip('/').split('/')[-1]

        if action == 'cancel':
            booking.status = 'cancelled'
            booking.save()
            return Response({'message': 'Booking cancelled.', 'booking': BookingSerializer(booking).data})

        elif action == 'mark-paid' or action == 'mark_paid':
            # Customer marked as paid -> Goes to pending verification
            booking.payment_status = 'pending_verification'
            booking.status = 'pending'
            booking.save()
            return Response({'message': 'Payment submitted for verification. Booking status is pending review.', 'booking': BookingSerializer(booking).data})

        elif action == 'approve-payment' or action == 'approve' or action == 'approve_payment':
            # Staff verifies payment and approves booking
            if not request.user.is_staff:
                return Response({'error': 'Only staff members can approve payments.'}, status=status.HTTP_403_FORBIDDEN)
            booking.payment_status = 'paid'
            booking.status = 'confirmed'
            booking.save()
            return Response({'message': 'Payment verified and booking confirmed!', 'booking': BookingSerializer(booking).data})

        new_status = request.data.get('status', 'cancelled')
        valid_statuses = [s[0] for s in Booking.STATUS_CHOICES]
        if new_status not in valid_statuses:
            return Response({'error': f'Invalid status. Allowed values: {valid_statuses}'}, status=status.HTTP_400_BAD_REQUEST)

        booking.status = new_status
        if new_status == 'confirmed' and request.user.is_staff:
            booking.payment_status = 'paid'
        booking.save()

        return Response({
            'message': f'Booking status updated to {new_status}.',
            'booking': BookingSerializer(booking).data
        }, status=status.HTTP_200_OK)


class RoomRequestListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from .models import RoomRequest
        from .serializers import RoomRequestSerializer

        if request.user.is_staff:
            queryset = RoomRequest.objects.all().select_related('user').order_by('-created_at')
        else:
            queryset = RoomRequest.objects.filter(user=request.user).select_related('user').order_by('-created_at')

        status_filter = request.query_params.get('status')
        if status_filter and status_filter != 'all':
            queryset = queryset.filter(status=status_filter)

        serializer = RoomRequestSerializer(queryset, many=True)
        return Response(serializer.data)

    def post(self, request):
        from .serializers import RoomRequestSerializer

        serializer = RoomRequestSerializer(data=request.data)
        if serializer.is_valid():
            req_obj = serializer.save(user=request.user)
            return Response(RoomRequestSerializer(req_obj).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RoomRequestDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        from .models import RoomRequest
        from .serializers import RoomRequestSerializer

        try:
            if request.user.is_staff:
                req_obj = RoomRequest.objects.get(pk=pk)
            else:
                req_obj = RoomRequest.objects.get(pk=pk, user=request.user)
        except RoomRequest.DoesNotExist:
            return Response({'error': 'Request not found.'}, status=status.HTTP_404_NOT_FOUND)

        new_status = request.data.get('status')
        staff_notes = request.data.get('staff_notes')

        if new_status:
            req_obj.status = new_status
        if staff_notes is not None and request.user.is_staff:
            req_obj.staff_notes = staff_notes

        req_obj.save()
        return Response(RoomRequestSerializer(req_obj).data)