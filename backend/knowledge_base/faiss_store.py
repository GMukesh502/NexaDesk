
import faiss
import numpy as np


def create_faiss_index(embeddings):

    vectors = np.array(
        embeddings,
        dtype="float32"
    )

    dimension = vectors.shape[1]

    index = faiss.IndexFlatL2(dimension)

    index.add(vectors)

    return index


def search_faiss_index(index, query_embedding, top_k=2):

    query_vector = np.array(
        [query_embedding],
        dtype="float32"
    )

    distances, indices = index.search(
        query_vector,
        top_k
    )

    return indices[0], distances[0]



def retrieve_relevant_chunks(index, query_embedding, chunks, top_k=2):

    indices, distances = search_faiss_index(
        index,
        query_embedding,
        top_k
    )

    results = []

    for idx in indices:

        if idx >= 0:
            results.append(chunks[idx])

    return results
