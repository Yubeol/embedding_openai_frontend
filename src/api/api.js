import axios from 'axios'

const client = axios.create({ baseURL: '/api' })

export const fetchUsers = () =>
    client.get('/users').then((r) => r.data)

export const fetchRecommend = (userId, k = 12) =>
    client.get(`/users/${userId}/recommend`, { params: { k } }).then((r) => r.data)

export const fetchNext = (userId, k = 12) =>
    client.get(`/users/${userId}/next`, { params: { k } }).then((r) => r.data)

export const fetchHybrid = (userId, k = 12, weights = {}) =>
    client
        .get(`/users/${userId}/hybrid`, {
            params: { k, w_mf: weights.mf, w_seq: weights.seq, w_text: weights.text },
        })
        .then((r) => r.data)

export const fetchSimilarUsers = (userId, k = 10) =>
    client.get(`/users/${userId}/similar`, { params: { k } }).then((r) => r.data)

export const searchMovies = (query, k = 12) =>
    client.post('/search', { query, k }).then((r) => r.data)

export const fetchEmbeddingSpace = (userId, limit = 300) =>
    client
        .get(`/users/${userId}/embedding-space`, { params: { limit } })
        .then((r) => r.data)

export const fetchGenres = (userId) =>
    client.get(`/users/${userId}/genres`).then((r) => r.data)

export const fetchTasteText = (userId, k = 12) =>
    client.get(`/users/${userId}/taste-text`, { params: { k } }).then((r) => r.data)