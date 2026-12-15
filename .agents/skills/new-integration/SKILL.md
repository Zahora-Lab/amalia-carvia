---
name: new-integration
description: Añade un conector a un servicio externo (pagos, email, Moodle, WhatsApp…) con el cliente HTTP común, reintentos, modo fake para local y tests. Úsala al integrar cualquier API de terceros.
---

# Nueva integración externa

Referencia: `backend/app/integrations/email/` (interfaz, implementación real y fake).
1. Carpeta `backend/app/integrations/<proveedor>/` con:
   - `base.py`: un `Protocol` con las operaciones que necesita el negocio (no la API entera del
     proveedor) y dataclasses de entrada/salida.
   - `<proveedor>.py`: implementación real con `build_client()` y `request_with_retry()`.
     Reintenta solo operaciones idempotentes o con `Idempotency-Key`.
   - `fake.py`: implementación en memoria para local y tests.
   - `__init__.py`: fábrica `get_<x>(settings)` que elige real o fake según la configuración.
2. Configuración en `app/core/config.py` (`<PROVEEDOR>_API_KEY` como `SecretStr | None`, y
   validación si es obligatoria en producción) y en `.env.example` **sin valores**. El test
   `test_env_example_matches_settings` falla si se olvida.
3. **Webhooks entrantes** (p. ej. confirmación de pago):
   - Verifica la firma del proveedor antes de leer el cuerpo y rechaza si no coincide.
   - Guarda el evento crudo y procésalo de forma idempotente por su id de evento (tabla con
     `unique (provider, event_id)`).
   - Responde rápido (2xx) y deja el trabajo pesado a un job.
4. **Salientes que no pueden perderse** (avisos, bloqueos): patrón outbox — inserta en una tabla
   `outbox` en la misma transacción y que un job (skill `add-job`) la procese con reintentos.
5. Tests con `httpx.MockTransport`: éxito, reintento ante 503, error 4xx sin reintento, firma
   de webhook no válida.
6. Nunca registres en logs payloads con datos personales ni claves.
