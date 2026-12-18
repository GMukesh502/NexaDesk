
from django.db import models
from django.conf import settings


class KnowledgeDocument(models.Model):

    title = models.CharField(max_length=255)

    file = models.FileField(upload_to="knowledge_documents/")

    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    extracted_text = models.TextField(blank=True)

    embeddings = models.JSONField(default=list, blank=True)

    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
