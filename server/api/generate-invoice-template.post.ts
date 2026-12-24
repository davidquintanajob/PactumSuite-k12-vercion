const invoiceTemplateSystemPrompt = `Genera una plantilla HTML reutilizable de factura, fiel al diseño de las imágenes de referencia y alterándolo lo mínimo necesario. Devuelve únicamente HTML semántico completo con CSS incluido.

No inventes datos y no uses valores reales. Usa solo estos placeholders exactos:
Entidad: {{entidad.id_entidad}}, {{entidad.nombre}}, {{entidad.direccion}}, {{entidad.telefono}}, {{entidad.email}}, {{entidad.organismo}}, {{entidad.consecutivo}}, {{entidad.tipo_entidad}}, {{entidad.codigo_reo}}, {{entidad.codigo_nit}}, {{entidad.cuenta_bancaria}}.
Persona que genera: {{generador.id_usuario}}, {{generador.nombre}}, {{generador.nombre_usuario}}, {{generador.cargo}}, {{generador.rol}}.
Factura/lista: {{factura.numero}}, {{factura.fecha}}, {{factura.nota}}, {{factura.concepto}}, {{factura.cantidad_entradas}}, {{factura.subtotal}}, {{factura.subtotal_usd}}, {{factura.impuestos}}, {{factura.total}}, {{factura.total_usd}}, {{factura.moneda}}.

Las líneas de productos deben renderizarse como filas separadas usando exactamente este formato de bloque, con la apertura antes de <tr> y el cierre después de </tr>:
{{#each factura.entradas}}<tr><td>{{producto}}</td><td>{{codigo}}</td><td>{{unidad}}</td><td>{{cantidad}}</td><td>{{costo_unitario}}</td><td>{{costo_usd_unitario}}</td><td>{{subtotal}}</td><td>{{subtotal_usd}}</td><td>{{nota}}</td><td>{{fecha}}</td></tr>{{/each}}
No coloques el bloque dentro de una única fila. Incluye todos los campos de línea que tengan sentido para el diseño e incluye todos los productos. Si el usuario proporciona un HTML anterior, consérvalo y modifica solo lo necesario. Conserva las URLs de imágenes, firmas y logos recibidas, sin inventar ni sustituir ninguna.`

const IA_CHAT_COMPLETIONS_URL = 'https://apigateway.avangenio.net/chat/completions';

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const token = config.iaToken

  if (!token) {
    throw createError({
      statusCode: 500,
      statusMessage: 'NUXT_PUBLIC_IA_TOKEN no está configurado'
    })
  }

  const body = await readBody(event)
  if (!Array.isArray(body?.messages) || body.messages.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Se requiere una lista de mensajes para generar la plantilla'
    })
  }
  const userMessages = body.messages.filter((message: { role?: string }) => message?.role === 'user')
  if (userMessages.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Se requiere un mensaje de usuario para generar la plantilla'
    })
  }

  const authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`

  try {
    return await $fetch(IA_CHAT_COMPLETIONS_URL, {
      method: 'POST',
      headers: {
        Authorization: authorization,
        'Content-Type': 'application/json'
      },
      body: {
        model: 'radiance',
        messages: [
          {
            role: 'system',
            content: invoiceTemplateSystemPrompt
          },
          ...userMessages
        ]
      },
      timeout: 120000
    })
  } catch (error) {
    const upstreamError = error as {
      message?: string
      statusCode?: number
      response?: {
        status?: number
        headers?: { get(name: string): string | null }
      }
      data?: {
        message?: string
        error?: string | { message?: string; type?: string; code?: string }
      }
    }
    const upstreamStatus = upstreamError.statusCode || upstreamError.response?.status
    const retryAfter = upstreamError.response?.headers?.get('retry-after') || undefined
    const providerError = upstreamError.data?.error
    const upstreamMessage = typeof providerError === 'string'
      ? providerError
      : providerError?.message || upstreamError.data?.message || upstreamError.message || 'Error desconocido del servicio de IA'
    const safeMessage = upstreamMessage.split(token).join('[redacted]').slice(0, 500)

    console.error('Error al generar la plantilla de factura con IA:', {
      upstreamStatus,
      upstreamMessage: safeMessage
    })
    if (upstreamStatus === 429 && retryAfter) {
      setResponseHeader(event, 'Retry-After', retryAfter)
    }
    throw createError({
      statusCode: upstreamStatus === 429 ? 429 : 502,
      statusMessage: upstreamStatus === 429
        ? 'Se alcanzó el límite de solicitudes del servicio de IA'
        : 'El servicio de IA no pudo generar la plantilla',
      data: {
        upstreamStatus,
        upstreamMessage: safeMessage,
        retryAfter
      }
    })
  }
})
