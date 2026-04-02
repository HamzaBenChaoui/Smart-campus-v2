import client from './client'

export const getWeeklySchedule = async (filiere, semestre, week) => {
  const res = await client.get(`/schedule/weekly/?filiere=${filiere}&semestre=${semestre}&week=${week}`)
  return res.data.data
}

export const getTodaySchedule = async (filiere, semestre) => {
  const day = new Date().getDay() // 1=Mon ... 5=Fri
  const adjustedDay = day === 0 || day === 6 ? 1 : day - 1 // Map to 0-4
  const res = await client.get(`/schedule/?filiere=${filiere}&semestre=${semestre}&day=${adjustedDay}`)
  return res.data.data
}
