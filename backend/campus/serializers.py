from rest_framework import serializers
from .models import Building, Room, Schedule


class RoomListSerializer(serializers.ModelSerializer):
    building_name = serializers.CharField(source='building.name', read_only=True)

    class Meta:
        model = Room
        fields = ['id', 'name', 'building', 'building_name', 'floor', 'type',
                  'capacity', 'equipment', 'status', 'latitude', 'longitude']


class ScheduleSerializer(serializers.ModelSerializer):
    room_name = serializers.CharField(source='room.name', read_only=True)
    day_label = serializers.CharField(source='get_day_of_week_display', read_only=True)

    class Meta:
        model = Schedule
        fields = ['id', 'room', 'room_name', 'filiere', 'semestre', 'day_of_week', 'day_label',
                  'start_time', 'end_time', 'subject', 'professor', 'week_number']


class RoomDetailSerializer(serializers.ModelSerializer):
    building_name = serializers.CharField(source='building.name', read_only=True)
    schedules = ScheduleSerializer(many=True, read_only=True)

    class Meta:
        model = Room
        fields = ['id', 'name', 'building', 'building_name', 'floor', 'type',
                  'capacity', 'equipment', 'status', 'latitude', 'longitude', 'schedules']


class BuildingSerializer(serializers.ModelSerializer):
    room_count = serializers.SerializerMethodField()

    class Meta:
        model = Building
        fields = ['id', 'name', 'description', 'icon_color', 'latitude', 'longitude', 'room_count']

    def get_room_count(self, obj):
        return obj.rooms.count()
