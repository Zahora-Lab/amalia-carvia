"""Autenticación y autorización.

- El JWT de Supabase se verifica en local: ES256/RS256 contra el JWKS del proyecto (con caché y
  refresco si rota la clave) o HS256 con `SUPABASE_JWT_SECRET` si el proyecto usa la clave heredada.
- El rol y los ámbitos viajan en `app_metadata` del propio token: el usuario no puede
  modificarlos y no hace falta consultar la base de datos en cada petición.
- No existe ningún modo que salte la verificación, ni siquiera en local.
"""

from collections.abc import Callable
from collections.abc import Iterable
from dataclasses import dataclass
from dataclasses import field
from enum import StrEnum
from typing import Annotated
from typing import Any

import jwt
import structlog
from fastapi import Depends
from fastapi import Request
from fastapi.security import HTTPAuthorizationCredentials
from fastapi.security import HTTPBearer

from app.core.config import Settings
from app.core.errors import ForbiddenError
from app.core.errors import UnauthorizedError
from app.core.observability import set_user

logger = structlog.get_logger(__name__)


class Role(StrEnum):
    """Roles de la aplicación. Cada proyecto añade los suyos aquí y en `frontend/shared`."""

    USER = "user"
    ADMIN = "admin"
    SUPERADMIN = "superadmin"


ASYMMETRIC_ALGORITHMS = ("ES256", "RS256")


@dataclass(frozen=True, slots=True)
class CurrentUser:
    id: str
    email: str | None
    role: Role
    scopes: frozenset[str]
    token: str = field(repr=False)

    def has_role(self, *roles: Role) -> bool:
        """`superadmin` tiene siempre todos los permisos."""
        return self.role is Role.SUPERADMIN or self.role in roles

    def has_scope(self, scope: str) -> bool:
        return self.role is Role.SUPERADMIN or scope in self.scopes


class TokenVerifier:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._jwks = jwt.PyJWKClient(settings.jwks_url, cache_keys=True, lifespan=600, timeout=5)

    def verify(self, token: str) -> dict[str, Any]:
        try:
            header = jwt.get_unverified_header(token)
            algorithm = header.get("alg")
            key: Any
            if algorithm in ASYMMETRIC_ALGORITHMS:
                key = self._jwks.get_signing_key_from_jwt(token).key
            elif algorithm == "HS256" and self._settings.supabase_jwt_secret is not None:
                key = self._settings.supabase_jwt_secret.get_secret_value()
            else:
                raise UnauthorizedError("Algoritmo de firma no admitido")

            claims: dict[str, Any] = jwt.decode(
                token,
                key,
                algorithms=[algorithm],
                audience=self._settings.jwt_audience,
                issuer=self._settings.jwt_issuer,
                options={"require": ["exp", "sub", "aud", "iss"]},
                leeway=10,
            )
        except jwt.PyJWKClientConnectionError as exc:
            logger.warning("jwks_unreachable", error=str(exc))
            raise UnauthorizedError("No se pudo verificar la sesión") from exc
        except jwt.PyJWTError as exc:
            raise UnauthorizedError("Sesión no válida o caducada") from exc
        return claims


def _parse_role(value: object) -> Role:
    try:
        return Role(str(value))
    except ValueError:
        return Role.USER


def _parse_scopes(value: object) -> frozenset[str]:
    if not isinstance(value, Iterable) or isinstance(value, str | bytes):
        return frozenset()
    return frozenset(str(scope) for scope in value)


def user_from_claims(claims: dict[str, Any], token: str) -> CurrentUser:
    app_metadata = claims.get("app_metadata")
    metadata = app_metadata if isinstance(app_metadata, dict) else {}
    return CurrentUser(
        id=str(claims["sub"]),
        email=claims.get("email"),
        role=_parse_role(metadata.get("role", Role.USER)),
        scopes=_parse_scopes(metadata.get("scopes")),
        token=token,
    )


_bearer = HTTPBearer(auto_error=False)


def get_token_verifier(request: Request) -> TokenVerifier:
    verifier: TokenVerifier = request.app.state.token_verifier
    return verifier


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
    verifier: Annotated[TokenVerifier, Depends(get_token_verifier)],
) -> CurrentUser:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise UnauthorizedError
    user = user_from_claims(verifier.verify(credentials.credentials), credentials.credentials)
    structlog.contextvars.bind_contextvars(user_id=user.id)
    set_user(user.id)
    return user


CurrentUserDep = Annotated[CurrentUser, Depends(get_current_user)]


def require_role(*roles: Role) -> Callable[[CurrentUser], CurrentUser]:
    """Dependencia: `user: Annotated[CurrentUser, Depends(require_role(Role.ADMIN))]`."""

    def dependency(user: CurrentUserDep) -> CurrentUser:
        if not user.has_role(*roles):
            raise ForbiddenError
        return user

    return dependency


def ensure_scope(user: CurrentUser, scope: str) -> None:
    """Comprueba un ámbito que depende de los datos (sede, provincia…) dentro de un servicio."""
    if not user.has_scope(scope):
        raise ForbiddenError
