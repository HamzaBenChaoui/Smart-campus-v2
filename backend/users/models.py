from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLE_CHOICES = [
        ('student', 'Étudiant'),
        ('admin', 'Administrateur'),
    ]
    FILIERE_CHOICES = [
        ('IL', 'Ingénierie Logicielle'),
        ('SDBDIA', 'SDBDIA'),
        ('MGSI', 'MGSI'),
        ('SITCN', 'SITCN'),
    ]
    SEMESTRE_CHOICES = [
        ('S1', 'Semestre 1'),
        ('S2', 'Semestre 2'),
        ('S7', 'Semestre 7'),
        ('S8', 'Semestre 8'),
        ('S9', 'Semestre 9'),
        ('S10', 'Semestre 10'),
    ]

    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='student')
    filiere = models.CharField(max_length=10, choices=FILIERE_CHOICES, blank=True, null=True)
    semestre = models.CharField(max_length=5, choices=SEMESTRE_CHOICES, blank=True, null=True)

    class Meta:
        ordering = ['last_name', 'first_name']

    def __str__(self):
        return f"{self.last_name} {self.first_name} ({self.filiere or 'N/A'})"
