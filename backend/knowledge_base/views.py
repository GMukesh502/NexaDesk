
import numpy as np

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser

from PyPDF2 import PdfReader

from .models import KnowledgeDocument
from .serializers import KnowledgeDocumentSerializer

from .rag_utils import (
    split_text_into_chunks,
    generate_embeddings,
    build_faiss_index,
    save_faiss_index,
    load_faiss_index,
    generate_query_embedding,
    generate_rag_answer
)


class KnowledgeDocumentUploadView(APIView):

    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):

        print("\n========== KNOWLEDGE UPLOAD START ==========")
        print("Customer ID:", request.user.id)

        serializer = KnowledgeDocumentSerializer(
            data=request.data
        )

        if not serializer.is_valid():

            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        document = None

        try:

            document = serializer.save(
                uploaded_by=request.user
            )

            print("DOCUMENT SAVED:", document.title)
            print("PDF PATH:", document.file.path)

            reader = PdfReader(document.file.path)

            extracted_text = ""

            for page_number, page in enumerate(reader.pages, start=1):

                page_text = page.extract_text() or ""

                extracted_text += page_text + "\n"

                print(
                    f"PAGE {page_number} EXTRACTED:",
                    len(page_text)
                )

            if not extracted_text.strip():

                return Response(
                    {
                        "error": "No readable text found in PDF."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            document.extracted_text = extracted_text
            document.save(update_fields=["extracted_text"])

            print("TOTAL EXTRACTED CHARACTERS:", len(extracted_text))

            user_documents = KnowledgeDocument.objects.filter(
                uploaded_by=request.user
            )

            all_chunks = []
            all_embeddings = []

            for saved_document in user_documents:

                if not saved_document.extracted_text:
                    continue

                print(
                    "PROCESSING DOCUMENT:",
                    saved_document.title
                )

                document_chunks = split_text_into_chunks(
                    saved_document.extracted_text
                )

                if not document_chunks:
                    continue

                print(
                    "TOTAL DOCUMENT CHUNKS:",
                    len(document_chunks)
                )

                document_embeddings = generate_embeddings(
                    document_chunks
                )

                document_embeddings = np.asarray(
                    document_embeddings,
                    dtype=np.float32
                )

                if document_embeddings.ndim != 2:
                    raise ValueError(
                        "Embeddings must be a 2D array."
                    )

                if len(document_embeddings) != len(document_chunks):
                    raise ValueError(
                        "Chunk and embedding counts do not match."
                    )

                if not np.all(np.isfinite(document_embeddings)):
                    raise ValueError(
                        "Embeddings contain invalid values."
                    )

                for chunk in document_chunks:

                    all_chunks.append({

                        "text": chunk,

                        "document_id": saved_document.id,

                        "document_title": saved_document.title

                    })

                all_embeddings.extend(
                    document_embeddings.tolist()
                )

            if not all_chunks or not all_embeddings:

                raise ValueError(
                    "No valid document chunks or embeddings found."
                )

            print("TOTAL CHUNKS:", len(all_chunks))
            print("TOTAL EMBEDDINGS:", len(all_embeddings))

            index = build_faiss_index(
                all_embeddings
            )

            print("FAISS INDEX CREATED")
            print("FAISS INDEX SIZE:", index.ntotal)

            save_faiss_index(
                index,
                all_chunks,
                request.user.id
            )

            print("========== KNOWLEDGE UPLOAD SUCCESS ==========")

            return Response({

                "message": "PDF uploaded and knowledge base rebuilt successfully.",

                "customer_id": request.user.id,

                "total_documents": user_documents.count(),

                "total_chunks": len(all_chunks),

                "total_embeddings": len(all_embeddings),

                "faiss_index_size": index.ntotal,

                "document": KnowledgeDocumentSerializer(
                    document
                ).data

            }, status=status.HTTP_201_CREATED)

        except Exception as e:

            print("\n========== KNOWLEDGE UPLOAD ERROR ==========")
            print("ERROR:", repr(e))

            import traceback
            traceback.print_exc()

            print("========== KNOWLEDGE UPLOAD FAILED ==========")

            return Response({

                "error": str(e),

                "message": "PDF was uploaded, but knowledge base indexing failed."

            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class RAGQuestionView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        question = request.data.get("question", "")

        if not isinstance(question, str) or not question.strip():

            return Response({

                "error": "Question is required."

            }, status=status.HTTP_400_BAD_REQUEST)

        print("\n========== RAG QUESTION START ==========")
        print("Customer ID:", request.user.id)
        print("Question:", question)

        try:

            index, chunks = load_faiss_index(
                request.user.id
            )

            if index is None or index.ntotal == 0:

                return Response({

                    "error": "Knowledge base is empty. Upload a PDF first."

                }, status=status.HTTP_404_NOT_FOUND)

            print("FAISS INDEX LOADED")
            print("TOTAL INDEX VECTORS:", index.ntotal)

            query_embedding = generate_query_embedding(
                question
            )

            query_embedding = np.asarray(
                query_embedding,
                dtype=np.float32
            )

            if query_embedding.ndim == 1:

                query_embedding = query_embedding.reshape(1, -1)

            if query_embedding.shape[1] != index.d:

                return Response({

                    "error": "Query embedding dimension does not match FAISS index.",

                    "query_dimension": int(query_embedding.shape[1]),

                    "index_dimension": int(index.d)

                }, status=status.HTTP_400_BAD_REQUEST)

            if not np.all(np.isfinite(query_embedding)):

                raise ValueError(
                    "Query embedding contains invalid values."
                )

            query_norm = np.linalg.norm(
                query_embedding,
                axis=1,
                keepdims=True
            )

            if np.any(query_norm == 0):

                raise ValueError(
                    "Query embedding has zero magnitude."
                )

            query_embedding = query_embedding / query_norm

            top_k = min(5, index.ntotal)

            scores, indices = index.search(
                query_embedding,
                top_k
            )

            similarity_threshold = 0.35

            print("RETRIEVED SCORES:", scores[0].tolist())

            relevant_chunks = []
            retrieval_scores = []
            source_documents = []

            seen_chunks = set()
            seen_documents = set()

            for score, idx in zip(scores[0], indices[0]):

                if idx < 0:
                    continue

                if score < similarity_threshold:
                    continue

                if idx >= len(chunks):
                    continue

                chunk_data = chunks[idx]

                if isinstance(chunk_data, dict):

                    chunk_text = chunk_data["text"]

                    document_id = chunk_data["document_id"]

                    document_title = chunk_data["document_title"]

                else:

                    chunk_text = chunk_data

                    document_id = None

                    document_title = "Previously indexed document"

                normalized_chunk = " ".join(
                    chunk_text.lower().split()
                )

                if normalized_chunk in seen_chunks:
                    continue

                seen_chunks.add(normalized_chunk)

                relevant_chunks.append(chunk_text)

                retrieval_scores.append({

                    "score": round(float(score), 4),

                    "chunk_index": int(idx),

                    "document_id": document_id,

                    "document_title": document_title

                })

                if document_id not in seen_documents:

                    seen_documents.add(document_id)

                    source_documents.append({

                        "document_id": document_id,

                        "document_title": document_title

                    })

            print("FILTERED CHUNKS:", len(relevant_chunks))

            if not relevant_chunks:

                return Response({

                    "question": question,

                    "answer": (
                        "I could not find relevant information in "
                        "the uploaded documents. Please contact "
                        "customer support."
                    ),

                    "retrieved_chunks": [],

                    "retrieval_scores": [],

                    "source_documents": []

                }, status=status.HTTP_200_OK)

            context = "\n\n".join(
                relevant_chunks
            )

            answer = generate_rag_answer(
                question,
                context
            )

            print("RAG ANSWER GENERATED")
            print("========== RAG QUESTION SUCCESS ==========")

            return Response({

                "question": question,

                "answer": answer,

                "retrieved_chunks": relevant_chunks,

                "retrieval_scores": retrieval_scores,

                "source_documents": source_documents

            }, status=status.HTTP_200_OK)

        except Exception as e:

            print("\n========== RAG QUESTION ERROR ==========")
            print("ERROR:", repr(e))

            import traceback
            traceback.print_exc()

            return Response({

                "error": str(e)

            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
