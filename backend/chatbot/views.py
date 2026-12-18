
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import ChatMessage
from .serializers import ChatMessageSerializer
from .services import generate_ai_reply


class ChatAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        user_message = request.data.get("message", "").strip()

        if not user_message:
            return Response(
                {"error": "Message cannot be empty"},
                status=status.HTTP_400_BAD_REQUEST
            )

        user_chat = ChatMessage.objects.create(
            user=request.user,
            message=user_message,
            role="USER"
        )

        try:
            ai_reply = generate_ai_reply(user_message)

            ai_chat = ChatMessage.objects.create(
                user=request.user,
                message=ai_reply,
                role="AI"
            )

            return Response({
                "user_message": ChatMessageSerializer(user_chat).data,
                "ai_response": ChatMessageSerializer(ai_chat).data
            }, status=status.HTTP_200_OK)

        except Exception:
            return Response(
                {"error": "Unable to generate AI response. Please try again."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )
