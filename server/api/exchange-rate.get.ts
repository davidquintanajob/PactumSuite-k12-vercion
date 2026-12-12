export default defineEventHandler(async () => {
  const config = useRuntimeConfig()
  const token = config.eltoqueApiToken

  if (!token) {
    throw createError({
      statusCode: 500,
      statusMessage: 'ElToque API token is not configured'
    })
  }

  const authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`

  try {
    return await $fetch('https://tasas.eltoque.com/v1/trmi', {
      headers: { Authorization: authorization },
      timeout: 10000
    })
  } catch (error) {
    console.error('Error al consumir API de tasas de ElToque:', error)
    throw createError({
      statusCode: 502,
      statusMessage: 'No se pudo obtener la tasa de cambio de ElToque'
    })
  }
})
