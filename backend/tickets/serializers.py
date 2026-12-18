
from rest_framework import serializers
from .models import Ticket


class TicketSerializer(serializers.ModelSerializer):

    customer_name = serializers.CharField(
        source="customer.username",
        read_only=True
    )

    assigned_agent_name = serializers.CharField(
        source="assigned_agent.username",
        read_only=True,
        allow_null=True
    )

    class Meta:
        model = Ticket
        fields = "__all__"

        read_only_fields = [
            "customer",
            "conversation",
            "assigned_agent",
            "status",
            "created_at",
            "updated_at"
        ]


class AgentTicketSerializer(serializers.ModelSerializer):

    customer_name = serializers.CharField(
        source="customer.username",
        read_only=True
    )

    class Meta:
        model = Ticket
        fields = [
            "id",
            "customer",
            "customer_name",
            "conversation",
            "assigned_agent",
            "title",
            "description",
            "category",
            "priority",
            "status",
            "created_at",
            "updated_at"
        ]
