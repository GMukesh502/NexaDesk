
from rest_framework import generics, permissions
from .models import Ticket
from .serializers import TicketSerializer, AgentTicketSerializer


class TicketListCreateView(generics.ListCreateAPIView):

    serializer_class = TicketSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Ticket.objects.filter(
            customer=self.request.user
        ).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)


class TicketDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = TicketSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Ticket.objects.filter(
            customer=self.request.user
        )


class IsAgent(permissions.BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and getattr(request.user, "role", None) == "AGENT"
        )


class AgentTicketListView(generics.ListAPIView):

    serializer_class = AgentTicketSerializer
    permission_classes = [permissions.IsAuthenticated, IsAgent]

    def get_queryset(self):
        queryset = Ticket.objects.filter(
            assigned_agent=self.request.user
        ).order_by("-created_at")

        status_filter = self.request.query_params.get("status")
        priority_filter = self.request.query_params.get("priority")

        if status_filter:
            queryset = queryset.filter(status=status_filter.upper())

        if priority_filter:
            queryset = queryset.filter(priority=priority_filter.upper())

        return queryset


class AgentTicketUpdateView(generics.UpdateAPIView):

    serializer_class = AgentTicketSerializer
    permission_classes = [permissions.IsAuthenticated, IsAgent]

    def get_queryset(self):
        return Ticket.objects.filter(
            assigned_agent=self.request.user
        )
