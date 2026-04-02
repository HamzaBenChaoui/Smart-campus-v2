from django.db import models


class Building(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    icon_color = models.CharField(max_length=7, default='#3B82F6')
    latitude = models.FloatField(default=0)
    longitude = models.FloatField(default=0)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class Room(models.Model):
    TYPE_CHOICES = [
        ('amphi', 'Amphithéâtre'),
        ('TP', 'TP'),
        ('TD', 'TD'),
        ('CM', 'CM'),
        ('labo', 'Laboratoire'),
    ]
    STATUS_CHOICES = [
        ('libre', 'Libre'),
        ('occupee', 'Occupée'),
        ('reservee', 'Réservée'),
    ]

    building = models.ForeignKey(Building, on_delete=models.CASCADE, related_name='rooms')
    name = models.CharField(max_length=100)
    floor = models.IntegerField(default=0)
    type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    capacity = models.IntegerField(default=30)
    equipment = models.JSONField(default=list, blank=True)
    latitude = models.FloatField(default=0)
    longitude = models.FloatField(default=0)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='libre')

    class Meta:
        ordering = ['building__name', 'name']

    def __str__(self):
        return f"{self.name} ({self.building.name})"


class Schedule(models.Model):
    DAY_CHOICES = [
        (0, 'Lundi'),
        (1, 'Mardi'),
        (2, 'Mercredi'),
        (3, 'Jeudi'),
        (4, 'Vendredi'),
    ]
    FILIERE_CHOICES = [
        ('IL', 'IL'),
        ('SDBDIA', 'SDBDIA'),
        ('MGSI', 'MGSI'),
        ('SITCN', 'SITCN'),
    ]
    SEMESTRE_CHOICES = [
        ('S1', 'S1'),
        ('S2', 'S2'),
        ('S7', 'S7'),
        ('S8', 'S8'),
        ('S9', 'S9'),
        ('S10', 'S10'),
    ]

    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name='schedules')
    filiere = models.CharField(max_length=10, choices=FILIERE_CHOICES, default='IL')
    semestre = models.CharField(max_length=10, choices=SEMESTRE_CHOICES, default='S1')
    day_of_week = models.IntegerField(choices=DAY_CHOICES)
    start_time = models.TimeField()
    end_time = models.TimeField()
    subject = models.CharField(max_length=200)
    professor = models.CharField(max_length=200, blank=True)
    week_number = models.IntegerField(default=10)

    class Meta:
        ordering = ['day_of_week', 'start_time']

    def __str__(self):
        return f"{self.subject} - {self.get_day_of_week_display()} {self.start_time}-{self.end_time}"
