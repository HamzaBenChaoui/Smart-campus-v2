import client from './client'

export const getAnnouncements = async (filiere) => {
  const params = filiere ? `?filiere=${filiere}` : ''
  const res = await client.get(`/announcements/${params}`)
  return res.data.data
}
