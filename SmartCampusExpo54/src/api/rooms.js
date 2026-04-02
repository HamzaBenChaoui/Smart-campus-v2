import client from './client'

export const getRooms = async (params = {}) => {
  const query = new URLSearchParams(params).toString()
  const res = await client.get(`/rooms/${query ? '?' + query : ''}`)
  return res.data.data
}

export const getRoomDetail = async (id) => {
  const res = await client.get(`/rooms/${id}/`)
  return res.data.data
}

export const getBuildings = async () => {
  const res = await client.get('/buildings/')
  return res.data.data
}
