import api from './axios'

export const getTasks = () => api.get('/TodoTasks')
export const getTask = (id) => api.get(`/TodoTasks/${id}`)
export const createTask = (data) => api.post('/TodoTasks', data)
export const updateTask = (id, data) => api.put(`/TodoTasks/${id}`, data)
export const deleteTask = (id) => api.delete(`/TodoTasks/${id}`)

export const getCategories = () => api.get('/TodoCategories')
export const createCategory = (data) => api.post('/TodoCategories', data)
export const updateCategory = (id, data) => api.put(`/TodoCategories/${id}`, data)
export const deleteCategory = (id) => api.delete(`/TodoCategories/${id}`)

export const getPriorities = () => api.get('/TodoPriorities')
export const createPriority = (data) => api.post('/TodoPriorities', data)
export const updatePriority = (id, data) => api.put(`/TodoPriorities/${id}`, data)
export const deletePriority = (id) => api.delete(`/TodoPriorities/${id}`)
