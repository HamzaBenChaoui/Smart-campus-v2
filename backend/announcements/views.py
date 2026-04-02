from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from .models import Announcement
from .serializers import AnnouncementSerializer


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def announcement_list(request):
    if request.method == 'GET':
        qs = Announcement.objects.all()
        filiere = request.query_params.get('filiere')
        semestre = request.query_params.get('semestre')
        if filiere:
            qs = qs.filter(target_filiere__in=[filiere, 'ALL'])
        if semestre:
            qs = qs.filter(target_semestre__in=[semestre, 'ALL'])
        return Response({'data': AnnouncementSerializer(qs, many=True).data})

    if not request.user.is_staff:
        return Response({'error': 'Accès refusé'}, status=status.HTTP_403_FORBIDDEN)

    serializer = AnnouncementSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({'data': serializer.data}, status=status.HTTP_201_CREATED)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def announcement_detail(request, pk):
    try:
        announcement = Announcement.objects.get(pk=pk)
    except Announcement.DoesNotExist:
        return Response({'error': 'Annonce non trouvée'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response({'data': AnnouncementSerializer(announcement).data})

    if not request.user.is_staff:
        return Response({'error': 'Accès refusé'}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'PUT':
        serializer = AnnouncementSerializer(announcement, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({'data': serializer.data})
        return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

    announcement.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)
