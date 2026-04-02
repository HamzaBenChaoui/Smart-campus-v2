from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .models import PushNotification
from .serializers import PushNotificationSerializer, SendNotificationSerializer

User = get_user_model()


@api_view(['POST'])
@permission_classes([IsAdminUser])
def send_notification(request):
    serializer = SendNotificationSerializer(data=request.data)
    if serializer.is_valid():
        target_filiere = serializer.validated_data['target_filiere']
        target_semestre = serializer.validated_data['target_semestre']
        
        qs = User.objects.filter(role='student', is_active=True)
        if target_filiere != 'ALL':
            qs = qs.filter(filiere=target_filiere)
        if target_semestre != 'ALL':
            qs = qs.filter(semestre=target_semestre)
        count = qs.count()

        # Stub Firebase — just log to DB
        notif = PushNotification.objects.create(
            title=serializer.validated_data['title'],
            message=serializer.validated_data['message'],
            target_filiere=target_filiere,
            target_semestre=target_semestre,
            recipient_count=count,
            status='sent',
        )
        return Response({
            'data': PushNotificationSerializer(notif).data,
            'detail': f'Notification envoyée à {count} destinataires (Firebase stubbed)'
        }, status=status.HTTP_201_CREATED)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def notification_history(request):
    history = PushNotification.objects.all()
    return Response({'data': PushNotificationSerializer(history, many=True).data})
