
from rest_framework import serializers
from .models import ChatMessage


class ChatMessageSerializer(serializers.ModelSerializer):

    class Meta:
        model = ChatMessage
        fields = [
            "id",
            "user",
            "message",
            "role",
            "created_at"
        ]

        read_only_fields = [
            "id",
            "user",
            "role",
            "created_at"
        ]
