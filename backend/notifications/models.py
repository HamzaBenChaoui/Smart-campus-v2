from django.db import models


class PushNotification(models.Model):
    STATUS_CHOICES = [
        ('sent', 'Envoyée'),
        ('failed', 'Échouée'),
        ('pending', 'En attente'),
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
    message = models.TextField()
    target_filiere = models.CharField(max_length=10, choices=TARGET_CHOICES, default='ALL')
    target_semestre = models.CharField(max_length=10, choices=SEMESTRE_CHOICES, default='ALL')
    recipient_count = models.IntegerField(default=0)
    sent_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='sent')

    class Meta:
        ordering = ['-sent_at']

    def __str__(self):
        return f"{self.title} → {self.target_filiere} ({self.recipient_count})"
