from rest_framework import serializers
from .models import KnowledgeDocument


class KnowledgeDocumentSerializer(serializers.ModelSerializer):

    class Meta:
        model = KnowledgeDocument
        fields = "__all__"
        read_only_fields = ["uploaded_by", "extracted_text", "uploaded_at"]