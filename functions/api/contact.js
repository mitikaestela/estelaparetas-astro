const recipient = 'info@estelaparetas.es';

export async function onRequestPost({ request, env }) {
  if (!env.CF_EMAIL_API_TOKEN || !env.CF_ACCOUNT_ID || !env.CONTACT_FROM_EMAIL) {
    return Response.json({ error: 'El formulario todavía no está configurado.' }, { status: 503 });
  }

  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return Response.json({ error: 'Solicitud no permitida.' }, { status: 403 });
  }

  if (Number(request.headers.get('Content-Length') || 0) > 16000) {
    return Response.json({ error: 'El mensaje es demasiado largo.' }, { status: 413 });
  }

  let fields;
  try { fields = await request.formData(); }
  catch { return Response.json({ error: 'Formulario no válido.' }, { status: 400 }); }

  // A hidden field catches simple automated submissions without storing their data.
  if (fields.get('website')) return Response.json({ ok: true });

  const email = String(fields.get('email') || '').trim();
  const name = String(fields.get('name') || '').trim();
  const message = String(fields.get('message') || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
      name.length > 120 || message.length > 4000) {
    return Response.json({ error: 'Revisa los datos del formulario.' }, { status: 400 });
  }

  const body = [
    name ? `Nombre: ${name}` : 'Solicitud de contacto desde el menú',
    `Correo: ${email}`,
    message ? `\nMensaje:\n${message}` : '',
  ].filter(Boolean).join('\n');

  let sent;
  try {
    sent = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.CF_EMAIL_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM_EMAIL,
        to: recipient,
        subject: 'Nuevo contacto desde estelaparetas.es',
        text: body,
      }),
    });
  } catch {
    return Response.json({ error: 'No se pudo enviar el mensaje. Inténtalo más tarde.' }, { status: 502 });
  }
  const result = await sent.json().catch(() => ({}));
  const accepted = [...(result.result?.delivered || []), ...(result.result?.queued || [])].includes(recipient);
  if (!sent.ok || result.success !== true || !accepted) {
    return Response.json({ error: 'No se pudo enviar el mensaje. Inténtalo más tarde.' }, { status: 502 });
  }
  return Response.json({ ok: true });
}
