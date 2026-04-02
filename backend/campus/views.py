from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.db.models import Count, Q
from datetime import date

from .models import Building, Room, Schedule
from .serializers import (
    BuildingSerializer, RoomListSerializer, RoomDetailSerializer, ScheduleSerializer
)

User = get_user_model()


# ─── Dashboard ───────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAdminUser])
def dashboard_stats(request):
    today = date.today()
    data = {
        'total_rooms': Room.objects.count(),
        'active_students': User.objects.filter(role='student', is_active=True).count(),
        'il_students': User.objects.filter(role='student', filiere='IL', is_active=True).count(),
        'sdbdia_students': User.objects.filter(role='student', filiere='SDBDIA', is_active=True).count(),
        'mgsi_students': User.objects.filter(role='student', filiere='MGSI', is_active=True).count(),
        'sitcn_students': User.objects.filter(role='student', filiere='SITCN', is_active=True).count(),
        'announcements_count': 12,  # from Announcement model in real app
        'courses_today': Schedule.objects.filter(day_of_week=today.weekday()).count(),
        'rooms_used_today': Schedule.objects.filter(day_of_week=today.weekday()).values('room').distinct().count(),
    }
    return Response({'data': data})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_student(request):
    user = request.user
    schedules = Schedule.objects.filter(filiere=user.filiere, semestre=user.semestre, day_of_week=date.today().weekday())
    return Response({
        'data': {
            'filiere': user.filiere,
            'courses_today': ScheduleSerializer(schedules, many=True).data,
        }
    })


@api_view(['GET'])
@permission_classes([IsAdminUser])
def dashboard_activity(request):
    activities = [
        {'icon': '✏️', 'text': 'Salle B204 modifiée', 'time': 'Il y a 10 min'},
        {'icon': '📢', 'text': 'Annonce publiée – Changement salle TD Réseaux', 'time': 'Il y a 1h'},
        {'icon': '📅', 'text': 'Emploi du temps IL Semaine 10 mis à jour', 'time': 'Il y a 2h'},
        {'icon': '👤', 'text': 'Nouvel étudiant inscrit – Benchaoui Hamza', 'time': 'Hier'},
    ]
    return Response({'data': activities})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_occupation(request):
    today_weekday = date.today().weekday()
    schedules = Schedule.objects.filter(day_of_week=today_weekday).select_related('room')
    occupation = {}
    for s in schedules:
        room_name = s.room.name
        if room_name not in occupation:
            occupation[room_name] = []
        occupation[room_name].append({
            'start': str(s.start_time),
            'end': str(s.end_time),
            'subject': s.subject,
        })
    return Response({'data': occupation})


# ─── Buildings CRUD ──────────────────────────────────────────

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def building_list(request):
    if request.method == 'GET':
        buildings = Building.objects.all()
        return Response({'data': BuildingSerializer(buildings, many=True).data})

    if not request.user.is_staff:
        return Response({'error': 'Accès refusé'}, status=status.HTTP_403_FORBIDDEN)

    serializer = BuildingSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({'data': serializer.data}, status=status.HTTP_201_CREATED)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def building_detail(request, pk):
    try:
        building = Building.objects.get(pk=pk)
    except Building.DoesNotExist:
        return Response({'error': 'Bâtiment non trouvé'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response({'data': BuildingSerializer(building).data})

    if not request.user.is_staff:
        return Response({'error': 'Accès refusé'}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'PUT':
        serializer = BuildingSerializer(building, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({'data': serializer.data})
        return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

    building.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ─── Rooms CRUD ──────────────────────────────────────────────

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def room_list(request):
    if request.method == 'GET':
        qs = Room.objects.select_related('building')
        building = request.query_params.get('building')
        room_type = request.query_params.get('type')
        floor = request.query_params.get('floor')
        room_status = request.query_params.get('status')

        if building:
            qs = qs.filter(building_id=building)
        if room_type:
            qs = qs.filter(type=room_type)
        if floor:
            qs = qs.filter(floor=floor)
        if room_status:
            qs = qs.filter(status=room_status)

        return Response({'data': RoomListSerializer(qs, many=True).data})

    if not request.user.is_staff:
        return Response({'error': 'Accès refusé'}, status=status.HTTP_403_FORBIDDEN)

    serializer = RoomListSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({'data': serializer.data}, status=status.HTTP_201_CREATED)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def room_detail(request, pk):
    try:
        room = Room.objects.select_related('building').prefetch_related('schedules').get(pk=pk)
    except Room.DoesNotExist:
        return Response({'error': 'Salle non trouvée'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        today_weekday = date.today().weekday()
        today_schedules = Schedule.objects.filter(room=room, day_of_week=today_weekday).values(
            'subject', 'professor', 'filiere', 'semestre', 'start_time', 'end_time'
        )
        schedule_today = [
            {
                'subject': s['subject'],
                'professor': s['professor'],
                'filiere': s['filiere'],
                'semestre': s['semestre'],
                'startTime': s['start_time'].strftime('%H:%M'),
                'endTime': s['end_time'].strftime('%H:%M'),
            }
            for s in today_schedules
        ]
        data = RoomDetailSerializer(room).data
        data['scheduleToday'] = schedule_today
        return Response({'data': data})

    if not request.user.is_staff:
        return Response({'error': 'Accès refusé'}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'PUT':
        serializer = RoomListSerializer(room, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({'data': serializer.data})
        return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

    room.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ─── Schedule CRUD ───────────────────────────────────────────

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def schedule_list(request):
    if request.method == 'GET':
        qs = Schedule.objects.select_related('room')
        filiere = request.query_params.get('filiere')
        semestre = request.query_params.get('semestre')
        day = request.query_params.get('day')
        week = request.query_params.get('week')

        if filiere:
            qs = qs.filter(filiere=filiere)
        if semestre:
            qs = qs.filter(semestre=semestre)
        if day is not None:
            qs = qs.filter(day_of_week=day)
        if week:
            qs = qs.filter(week_number=week)

        return Response({'data': ScheduleSerializer(qs, many=True).data})

    if not request.user.is_staff:
        return Response({'error': 'Accès refusé'}, status=status.HTTP_403_FORBIDDEN)

    serializer = ScheduleSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({'data': serializer.data}, status=status.HTTP_201_CREATED)
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def schedule_weekly(request):
    filiere = request.query_params.get('filiere', 'IL')
    semestre = request.query_params.get('semestre', 'S1')
    week = request.query_params.get('week', 10)
    schedules = Schedule.objects.filter(filiere=filiere, semestre=semestre, week_number=week).select_related('room')

    grid = {}
    for s in schedules:
        day = s.get_day_of_week_display()
        # Use em dash (\u2013) to match frontend SLOT_LABELS format
        time_slot = f"{s.start_time.strftime('%H:%M')}\u2013{s.end_time.strftime('%H:%M')}"
        if day not in grid:
            grid[day] = {}
        grid[day][time_slot] = {
            'id': s.id,
            'subject': s.subject,
            'room': s.room_id,
            'roomName': s.room.name,
            'professor': s.professor,
            'startTime': s.start_time.strftime('%H:%M'),
            'endTime': s.end_time.strftime('%H:%M'),
        }
    return Response({'data': grid})


@api_view(['PUT', 'DELETE'])
@permission_classes([IsAdminUser])
def schedule_detail(request, pk):
    try:
        schedule = Schedule.objects.get(pk=pk)
    except Schedule.DoesNotExist:
        return Response({'error': 'Cours non trouvé'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'PUT':
        serializer = ScheduleSerializer(schedule, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({'data': serializer.data})
        return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

    schedule.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ─── Students (admin only) ───────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAdminUser])
def student_list(request):
    qs = User.objects.filter(role='student')
    filiere = request.query_params.get('filiere')
    semestre = request.query_params.get('semestre')

    if filiere:
        qs = qs.filter(filiere=filiere)
    if semestre:
        qs = qs.filter(semestre=semestre)

    from users.serializers import UserSerializer
    return Response({'data': UserSerializer(qs, many=True).data})


@api_view(['GET'])
@permission_classes([IsAdminUser])
def student_detail(request, pk):
    try:
        student = User.objects.get(pk=pk, role='student')
    except User.DoesNotExist:
        return Response({'error': 'Étudiant non trouvé'}, status=status.HTTP_404_NOT_FOUND)
    from users.serializers import UserSerializer
    return Response({'data': UserSerializer(student).data})


@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def student_deactivate(request, pk):
    try:
        student = User.objects.get(pk=pk, role='student')
    except User.DoesNotExist:
        return Response({'error': 'Étudiant non trouvé'}, status=status.HTTP_404_NOT_FOUND)
    student.is_active = False
    student.save()
    return Response({'data': {'detail': 'Étudiant désactivé'}})
