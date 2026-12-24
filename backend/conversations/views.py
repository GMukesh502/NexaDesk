
import logging
import time

from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils import timezone

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import Conversation, Message
from .serializers import ConversationSerializer, MessageSerializer

from knowledge_base.rag_utils import (
    search_faiss_index,
    generate_rag_answer,
    classify_support_ticket
)

from tickets.models import Ticket


logger = logging.getLogger(__name__)

User = get_user_model()


# ASSIGN AGENT

@transaction.atomic
def assign_agent(conversation):

    locked_conversation = Conversation.objects.select_for_update().get(
        pk=conversation.pk
    )

    if locked_conversation.agent_id:
        conversation.agent = locked_conversation.agent
        return locked_conversation.agent

    agents = list(
        User.objects.select_for_update().filter(
            role="AGENT",
            is_active=True
        ).order_by("id")
    )

    if not agents:
        return None

    agent_workloads = {}

    for agent in agents:
        agent_workloads[agent.id] = Ticket.objects.filter(
            assigned_agent=agent,
            status__in=["OPEN", "IN_PROGRESS"]
        ).count()

    selected_agent = min(
        agents,
        key=lambda agent: (
            agent_workloads[agent.id],
            agent.id
        )
    )

    locked_conversation.agent = selected_agent
    locked_conversation.save(update_fields=["agent", "updated_at"])

    conversation.agent = selected_agent

    return selected_agent


# SUPPORT ISSUE DETECTION

def is_likely_support_issue(message):

    message = message.lower().strip()

    issue_keywords = [
        "problem",
        "issue",
        "complaint",
        "error",
        "failed",
        "failure",
        "not working",
        "doesn't work",
        "does not work",
        "unable to",
        "cannot",
        "can't",
        "stuck",
        "broken",
        "missing",
        "wrong",
        "incorrect",
        "delay",
        "delayed",
        "late delivery",
        "not received",
        "not delivered",
        "refund",
        "return",
        "replacement",
        "cancel my order",
        "cancel order",
        "payment",
        "charged",
        "deducted",
        "transaction",
        "billing",
        "invoice",
        "damaged",
        "defective",
        "login",
        "password",
        "account blocked",
        "account suspended",
        "technical",
        "support",
        "order status"
    ]

    return any(keyword in message for keyword in issue_keywords)


# AUTOMATIC TICKET CREATION

def create_automatic_ticket(conversation, message_text):

    if not is_likely_support_issue(message_text):
        return None

    try:
        classification_start = time.perf_counter()

        classification = classify_support_ticket(message_text)

        classification_time = time.perf_counter() - classification_start

        logger.info(
            "Ticket classification completed in %.2f seconds",
            classification_time
        )

        if not classification:
            return None

        if not classification.get("create_ticket"):
            return None

        valid_categories = [
            "PAYMENT",
            "REFUND",
            "ORDER",
            "DELIVERY",
            "TECHNICAL",
            "OTHER"
        ]

        valid_priorities = [
            "LOW",
            "MEDIUM",
            "HIGH",
            "URGENT"
        ]

        category = classification.get("category", "OTHER")
        priority = classification.get("priority", "MEDIUM")

        if category not in valid_categories:
            category = "OTHER"

        if priority not in valid_priorities:
            priority = "MEDIUM"

        title = (
            classification.get("title")
            or message_text[:200]
        )[:200]

        reason = classification.get(
            "reason",
            "Automatically created"
        )

        description = (
            message_text
            + "\n\nReason: "
            + str(reason)
        )

        with transaction.atomic():

            locked_conversation = Conversation.objects.select_for_update().get(
                pk=conversation.pk
            )

            existing_ticket = Ticket.objects.filter(
                conversation=locked_conversation,
                status__in=["OPEN", "IN_PROGRESS"]
            ).first()

            agent = assign_agent(locked_conversation)

            if existing_ticket:

                if not existing_ticket.assigned_agent and agent:
                    existing_ticket.assigned_agent = agent

                if message_text not in existing_ticket.description:
                    existing_ticket.description += (
                        "\n\nAdditional message: " + message_text
                    )

                existing_ticket.save()

                return existing_ticket

            ticket = Ticket.objects.create(
                customer=locked_conversation.customer,
                conversation=locked_conversation,
                assigned_agent=agent,
                title=title,
                description=description,
                category=category,
                priority=priority,
                status="OPEN"
            )

            return ticket

    except Exception:
        logger.exception("Automatic ticket creation error")
        return None


# HUMAN REQUEST DETECTION

def is_human_request(message):

    message = message.lower().strip()

    keywords = [
        "human agent",
        "live agent",
        "talk to agent",
        "speak to agent",
        "talk to human",
        "speak to human",
        "real person",
        "support agent",
        "connect me to agent",
        "connect to agent",
        "connect me with an agent",
        "talk to a person",
        "speak with a person",
        "customer support representative"
    ]

    return any(keyword in message for keyword in keywords)


# GREETING DETECTION

def is_greeting(message):

    greetings = [
        "hi",
        "hii",
        "hiii",
        "hello",
        "hey",
        "good morning",
        "good afternoon",
        "good evening"
    ]

    return message.lower().strip() in greetings


# TICKET RESPONSE DATA

def get_ticket_data(ticket):

    if not ticket:
        return None

    return {
        "id": ticket.id,
        "title": ticket.title,
        "category": ticket.category,
        "priority": ticket.priority,
        "status": ticket.status,
        "assigned_agent": (
            ticket.assigned_agent.username
            if ticket.assigned_agent
            else None
        )
    }


# CREATE CONVERSATION

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_conversation(request):

    if request.user.role != "CUSTOMER":
        return Response(
            {"error": "Only customers can create conversations"},
            status=status.HTTP_403_FORBIDDEN
        )

    conversation = Conversation.objects.filter(
        customer=request.user,
        status="OPEN"
    ).order_by("-updated_at").first()

    if not conversation:

        conversation = Conversation.objects.create(
            customer=request.user,
            agent=None,
            subject="Live Chat",
            status="OPEN"
        )

        Message.objects.create(
            conversation=conversation,
            sender=None,
            sender_type="AI",
            message=(
                "Hello! Welcome to customer support. "
                "How can I help you today?"
            )
        )

    serializer = ConversationSerializer(conversation)

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )


# CONVERSATION LIST

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def conversation_list(request):

    user = request.user

    if user.role == "CUSTOMER":

        conversations = Conversation.objects.filter(
            customer=user
        )

    elif user.role == "AGENT":

        conversations = Conversation.objects.filter(
            agent=user
        )

    elif user.role == "ADMIN":

        conversations = Conversation.objects.all()

    else:

        return Response(
            {"error": "Permission denied"},
            status=status.HTTP_403_FORBIDDEN
        )

    conversations = conversations.order_by("-updated_at")

    serializer = ConversationSerializer(
        conversations,
        many=True
    )

    return Response(serializer.data)


# SEND MESSAGE

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def send_message(request, conversation_id):

    try:
        conversation = Conversation.objects.get(
            id=conversation_id
        )

    except Conversation.DoesNotExist:
        return Response(
            {"error": "Conversation not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    user = request.user

    # ROLE PERMISSIONS

    if user.role == "CUSTOMER":

        if conversation.customer_id != user.id:
            return Response(
                {"error": "You cannot access this conversation"},
                status=status.HTTP_403_FORBIDDEN
            )

        sender_type = "CUSTOMER"

    elif user.role == "AGENT":

        if conversation.agent_id != user.id:
            return Response(
                {"error": "You are not assigned to this conversation"},
                status=status.HTTP_403_FORBIDDEN
            )

        sender_type = "AGENT"

    elif user.role == "ADMIN":

        sender_type = "AGENT"

    else:

        return Response(
            {"error": "Permission denied"},
            status=status.HTTP_403_FORBIDDEN
        )

    # VALIDATE MESSAGE

    message_text = request.data.get("message", "")

    if not isinstance(message_text, str) or not message_text.strip():
        return Response(
            {"error": "Message cannot be empty"},
            status=status.HTTP_400_BAD_REQUEST
        )

    message_text = message_text.strip()

    # SAVE CUSTOMER / AGENT MESSAGE

    customer_message = Message.objects.create(
        conversation=conversation,
        sender=user,
        sender_type=sender_type,
        message=message_text
    )

    conversation.updated_at = timezone.now()
    conversation.save(update_fields=["updated_at"])

    # CUSTOMER MESSAGE PROCESSING

    if sender_type == "CUSTOMER":

        # GREETING RESPONSE

        if is_greeting(message_text):

            ai_message = Message.objects.create(
                conversation=conversation,
                sender=None,
                sender_type="AI",
                message=(
                    "Hello! Welcome to customer support. "
                    "How can I help you today?"
                )
            )

            return Response({
                "message": "Message sent successfully",
                "customer_message": MessageSerializer(
                    customer_message
                ).data,
                "ai_reply": MessageSerializer(
                    ai_message
                ).data,
                "ticket": None
            }, status=status.HTTP_200_OK)

        # HUMAN AGENT REQUEST

        if is_human_request(message_text):

            agent = assign_agent(conversation)

            if agent:
                ai_reply = (
                    "You have been connected to our support team. "
                    f"{agent.username} will assist you shortly."
                )

            else:
                ai_reply = (
                    "Your request has been received. "
                    "No support agents are currently available."
                )

            ai_message = Message.objects.create(
                conversation=conversation,
                sender=None,
                sender_type="AI",
                message=ai_reply
            )

            return Response({
                "message": "Message sent successfully",
                "customer_message": MessageSerializer(
                    customer_message
                ).data,
                "ai_reply": MessageSerializer(
                    ai_message
                ).data,
                "assigned_agent": (
                    agent.username if agent else None
                ),
                "ticket": None
            }, status=status.HTTP_200_OK)

        # AUTOMATIC TICKET CLASSIFICATION

        ticket = create_automatic_ticket(
            conversation,
            message_text
        )

        # RAG CHATBOT

        try:

            rag_start = time.perf_counter()

            logger.info(
                "RAG started. User ID: %s, Conversation ID: %s",
                user.id,
                conversation.id
            )

            if conversation.customer_id != user.id:
                raise PermissionError(
                    "Conversation customer and authenticated user do not match."
                )

            # SEARCH KNOWLEDGE BASE

            retrieval_start = time.perf_counter()

            retrieved_chunks = search_faiss_index(
                message_text,
                user.id,
                top_k=3
            )

            retrieval_time = time.perf_counter() - retrieval_start

            logger.info(
                "FAISS retrieval completed in %.2f seconds. Chunks: %s",
                retrieval_time,
                len(retrieved_chunks)
            )

            # GENERATE GEMINI RESPONSE

            generation_start = time.perf_counter()

            answer = generate_rag_answer(
                message_text,
                retrieved_chunks
            )

            generation_time = time.perf_counter() - generation_start

            logger.info(
                "Gemini answer generated in %.2f seconds",
                generation_time
            )

            if not answer:
                raise ValueError(
                    "Gemini returned an empty response."
                )

            logger.info(
                "Total RAG processing time: %.2f seconds",
                time.perf_counter() - rag_start
            )

        except Exception:
            logger.exception("RAG response generation failed")

            answer = (
                "I'm having trouble processing your request right now. "
                "Please try again or request assistance from a support agent."
            )

        # SAVE AI RESPONSE

        ai_message = Message.objects.create(
            conversation=conversation,
            sender=None,
            sender_type="AI",
            message=answer
        )

        return Response({
            "message": "Message sent successfully",
            "customer_message": MessageSerializer(
                customer_message
            ).data,
            "ai_reply": MessageSerializer(
                ai_message
            ).data,
            "ticket": get_ticket_data(ticket)
        }, status=status.HTTP_200_OK)

    # AGENT / ADMIN REPLY

    return Response({
        "message": "Message sent successfully",
        "customer_message": MessageSerializer(
            customer_message
        ).data
    }, status=status.HTTP_200_OK)


# MESSAGE LIST

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def message_list(request, conversation_id):

    try:
        conversation = Conversation.objects.get(
            id=conversation_id
        )

    except Conversation.DoesNotExist:
        return Response(
            {"error": "Conversation not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    user = request.user

    if user.role == "CUSTOMER":

        if conversation.customer_id != user.id:
            return Response(
                {"error": "You cannot access this conversation"},
                status=status.HTTP_403_FORBIDDEN
            )

    elif user.role == "AGENT":

        if conversation.agent_id != user.id:
            return Response(
                {"error": "You are not assigned to this conversation"},
                status=status.HTTP_403_FORBIDDEN
            )

    elif user.role != "ADMIN":

        return Response(
            {"error": "Permission denied"},
            status=status.HTTP_403_FORBIDDEN
        )

    messages = Message.objects.filter(
        conversation=conversation
    ).order_by("created_at")

    serializer = MessageSerializer(
        messages,
        many=True
    )

    return Response(serializer.data)
