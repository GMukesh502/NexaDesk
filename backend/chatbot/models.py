
from django.db import models
from django.conf import settings


class ChatMessage(models.Model):

    ROLE_CHOICES = [
        ("USER", "User"),
        ("AI", "AI"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="chat_messages"
    )

    message = models.TextField()

    role = models.CharField(
        max_length=10,
        choices=ROLE_CHOICES
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.user.username} - {self.role}"
