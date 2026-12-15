# Runbook · Rotar claves expuestas

Si una clave aparece en un commit, un log o un mensaje, **rótala aunque borres el commit**.

| Clave | Dónde se rota | Dónde se actualiza |
| --- | --- | --- |
| Tokens de Vercel, GitHub u otros servicios | Panel del servicio | Secretos de GitHub Actions |

Después: revisa los logs del periodo expuesto, documenta el incidente y, si había datos
personales en riesgo, valora la notificación a la AEPD (72 h).
