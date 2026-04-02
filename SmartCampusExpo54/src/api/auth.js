import client from './client'
import AsyncStorage from '@react-native-async-storage/async-storage'

export const login = async (username, password) => {
  const res = await client.post('/auth/login/', { username, password })
  const { access, refresh, user } = res.data.data
  await AsyncStorage.multiSet([
    ['access_token', access],
    ['refresh_token', refresh],
    ['user_data', JSON.stringify(user)],
  ])
  return user
}

export const register = async (data) => {
  const res = await client.post('/auth/register/', data)
  return res.data
}

export const getMe = async () => {
  const res = await client.get('/auth/me/')
  return res.data.data
}

export const updateMe = async (data) => {
  const res = await client.patch('/auth/me/', data)
  return res.data.data
}

export const logout = async () => {
  await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'user_data'])
}

export const getStoredUser = async () => {
  const raw = await AsyncStorage.getItem('user_data')
  return raw ? JSON.parse(raw) : null
}
