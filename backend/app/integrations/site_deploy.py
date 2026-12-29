"""Regenera la web estática llamando al deploy hook de su hosting (Vercel)."""

from typing import Annotated
from typing import Protocol

import httpx
from fastapi import Depends

from app.core.deps import SettingsDep
from app.integrations.http import build_client
from app.integrations.http import request_with_retry


class SiteDeployer(Protocol):
    enabled: bool

    def deploy(self) -> None:
        """Lanza la regeneración. `IntegrationError` si el hosting no la acepta."""
        ...


class NoSiteDeployer:
    """Sin hook configurado (local y tests): no hace nada."""

    enabled = False

    def deploy(self) -> None:
        return


class HookSiteDeployer:
    enabled = True

    def __init__(self, url: str, client: httpx.Client | None = None) -> None:
        self._url = url
        self._client = client or build_client()

    def deploy(self) -> None:
        # Repetirlo es inocuo: el hosting descarta el despliegue anterior y se queda con el último.
        request_with_retry(
            self._client, "POST", self._url, provider="site_deploy", attempts=2, backoff_seconds=0.3
        )


def get_site_deployer(settings: SettingsDep) -> SiteDeployer:
    if settings.site_deploy_hook_url is None:
        return NoSiteDeployer()
    return HookSiteDeployer(settings.site_deploy_hook_url.get_secret_value())


SiteDeployerDep = Annotated[SiteDeployer, Depends(get_site_deployer)]
