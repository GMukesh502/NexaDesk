
from django.urls import path
from .views import KnowledgeDocumentUploadView, RAGQuestionView

urlpatterns = [
    path(
        "upload/",
        KnowledgeDocumentUploadView.as_view(),
        name="knowledge-upload"
    ),
    path(
        "ask/",
        RAGQuestionView.as_view(),
        name="rag-question"
    ),
]
