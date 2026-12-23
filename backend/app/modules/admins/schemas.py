"""Esquemas de la gestión de admins del CMS."""

from datetime import datetime
from typing import Annotated

from pydantic import AfterValidator
from pydantic import BaseModel
from pydantic import ConfigDict
from pydantic import EmailStr

from app.core.security import Role


class AdminCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    # Supabase guarda los correos en minúsculas.
    email: Annotated[EmailStr, AfterValidator(str.lower)]


class Admin(BaseModel):
    id: str
    email: str
    role: Role
    last_sign_in_at: datetime | None
