
from rest_framework import serializers
from .models import Conversation, Message


class MessageSerializer(serializers.ModelSerializer):

    sender_name = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = [
            "id",
            "conversation",
            "sender",
            "sender_name",
            "sender_type",
            "message",
            "created_at",
            "is_read"
        ]

        read_only_fields = [
            "id",
            "sender",
            "sender_name",
            "sender_type",
            "created_at",
            "is_read"
        ]

    def get_sender_name(self, obj):

        if obj.sender_type == "AI":
            return "AI Assistant"

        if obj.sender:
            return obj.sender.username

        return "Unknown"


class ConversationSerializer(serializers.ModelSerializer):

    customer_name = serializers.CharField(
        source="customer.username",
        read_only=True
    )

    agent_name = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = [
            "id",
            "customer",
            "customer_name",
            "agent",
            "agent_name",
            "subject",
            "status",
            "created_at",
            "updated_at"
        ]

        read_only_fields = [
            "id",
            "customer",
            "customer_name",
            "agent",
            "agent_name",
            "created_at",
            "updated_at"
        ]

    def get_agent_name(self, obj):

        if obj.agent:
            return obj.agent.username

        return None
