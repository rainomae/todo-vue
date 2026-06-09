import api from './axios'

export const login = (email, password) =>
  api.post('/Account/Login', { email, password })

export const register = (email, password, firstName, lastName) =>
  api.post('/Account/Register', { email, password, firstName, lastName })

export const refreshToken = (jwt, refreshToken) =>
  api.post('/Account/RefreshToken', { jwt, refreshToken })
