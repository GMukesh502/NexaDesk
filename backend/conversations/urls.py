
from django.urls import path
from . import views

urlpatterns = [
    path('create/', views.create_conversation, name='create_conversation'),

    path('', views.conversation_list, name='conversation_list'),

    path(
        '<int:conversation_id>/messages/',
        views.message_list,
        name='message_list'
    ),

    path(
        '<int:conversation_id>/send/',
        views.send_message,
        name='send_message'
    ),
]
