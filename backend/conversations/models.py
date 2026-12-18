
from django.db import models
from django.conf import settings


class Conversation(models.Model):

    STATUS_CHOICES = [
        ("OPEN", "Open"),
        ("CLOSED", "Closed"),
    ]

    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="customer_conversations"
    )

    agent = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="agent_conversations"
    )

    subject = models.CharField(
        max_length=255,
        default="Live Chat"
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="OPEN"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Conversation {self.id} - {self.customer.username}"


class Message(models.Model):

    SENDER_TYPES = [
        ("CUSTOMER", "Customer"),
        ("AGENT", "Agent"),
        ("AI", "AI Chatbot"),
    ]

    conversation = models.ForeignKey(
        Conversation,
        on_delete=models.CASCADE,
        related_name="messages"
    )

    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="sent_chat_messages"
    )

    sender_type = models.CharField(
        max_length=20,
        choices=SENDER_TYPES,
        default="CUSTOMER"
    )

    message = models.TextField()

    created_at = models.DateTimeField(auto_now_add=True)

    is_read = models.BooleanField(default=False)

    def __str__(self):
        sender_name = self.sender.username if self.sender else "AI"
        return f"{sender_name}: {self.message[:30]}"
