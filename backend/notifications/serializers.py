from rest_framework import serializers
from .models import PushNotification


class PushNotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = PushNotification
        fields = ['id', 'title', 'message', 'target_filiere', 'target_semestre',
                  'recipient_count', 'sent_at', 'status']
        read_only_fields = ['id', 'sent_at', 'status', 'recipient_count']


class SendNotificationSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=300)
    message = serializers.CharField()
    target_filiere = serializers.ChoiceField(choices=['IL', 'SDBDIA', 'MGSI', 'SITCN', 'ALL'])
    target_semestre = serializers.ChoiceField(choices=['S1', 'S2', 'S7', 'S8', 'S9', 'S10', 'ALL'])
