import axiosInstance from '../libs/axios'

export const autoEmailApi = {
  triggerIntervention: async (threshold = 50) => {
    const response = await axiosInstance.post('/auto-email/trigger', { threshold })
    return response.data
  }
}
