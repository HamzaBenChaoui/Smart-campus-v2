from django.db import models


class Announcement(models.Model):
    TYPE_CHOICES = [
        ('urgent', 'Urgent'),
        ('examen', 'Examen'),
        ('evenement', 'Événement'),
        ('info', 'Info'),
    ]
    TARGET_CHOICES = [
        ('IL', 'IL'),
        ('SDBDIA', 'SDBDIA'),
        ('MGSI', 'MGSI'),
        ('SITCN', 'SITCN'),
        ('ALL', 'Tous'),
    ]
    SEMESTRE_CHOICES = [
        ('S1', 'S1'),
        ('S2', 'S2'),
        ('S7', 'S7'),
        ('S8', 'S8'),
        ('S9', 'S9'),
        ('S10', 'S10'),
        ('ALL', 'Tous'),
    ]

    title = models.CharField(max_length=300)
    body = models.TextField()
    type = models.CharField(max_length=10, choices=TYPE_CHOICES, default='info')
    target_filiere = models.CharField(max_length=10, choices=TARGET_CHOICES, default='ALL')
    target_semestre = models.CharField(max_length=10, choices=SEMESTRE_CHOICES, default='ALL')
    notification_sent = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.get_type_display()}] {self.title}"
