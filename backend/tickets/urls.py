
from django.urls import path
from .views import (
    TicketListCreateView,
    TicketDetailView,
    AgentTicketListView,
    AgentTicketUpdateView
)

urlpatterns = [
    path("", TicketListCreateView.as_view(), name="ticket-list-create"),

    path("<int:pk>/", TicketDetailView.as_view(), name="ticket-detail"),

    path("agent/", AgentTicketListView.as_view(), name="agent-ticket-list"),

    path("agent/<int:pk>/",AgentTicketUpdateView.as_view(),name="agent-ticket-update"),
]
