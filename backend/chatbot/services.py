
import os
from google import genai
from google.genai.errors import APIError

from knowledge_base.models import KnowledgeDocument

from knowledge_base.rag_utils import (
    split_text_into_chunks,
    generate_embeddings,
    generate_query_embedding,
    generate_rag_answer
)

from knowledge_base.faiss_store import (
    create_faiss_index,
    retrieve_relevant_chunks
)


def generate_ai_reply(message):

    documents = KnowledgeDocument.objects.exclude(
        extracted_text__isnull=True
    ).exclude(
        extracted_text=""
    ).order_by("id")

    if not documents.exists():
        return "I don't have any knowledge-base documents available yet. Please contact customer support."

    all_chunks = []

    for document in documents:
        chunks = split_text_into_chunks(document.extracted_text)
        all_chunks.extend(chunks)

    if not all_chunks:
        return "I couldn't find any readable information in the uploaded documents."

    embeddings = generate_embeddings(all_chunks)

    index = create_faiss_index(embeddings)

    query_embedding = generate_query_embedding(message)

    relevant_chunks = retrieve_relevant_chunks(
        index,
        query_embedding,
        all_chunks,
        top_k=2
    )

    if not relevant_chunks:
        return "I couldn't find relevant information. Please contact customer support."

    context = "\n\n".join(relevant_chunks)

    answer = generate_rag_answer(
        message,
        context
    )

    return answer.strip()
