import re
from datetime import datetime as dt

from pydantic import EmailStr, Field

from src.base.base_validator import BaseValidator

TemplateIdType = str


class SendgridEmailTemplate(BaseValidator):
    id: str
    name: str
    subject: str
    template_id: str
    thumbnail_url: str
    updated_at: dt
    sendgrid_user_id: int = Field(validation_alias="user_id")
    active: bool
    editor: str
    generate_plain_content: bool
    html_content: str
    plain_content: str

    @property
    def substitutions(self) -> list[str]:
        return [
            *re.findall(r"{{\s*([\w.]+)\s*}}", self.subject),
            *re.findall(r"{{\s*([\w.]+)\s*}}", self.html_content),
        ]


class EmailRecipient(BaseValidator):
    email: EmailStr
    personalizations: dict[str, dict[str, str] | str] = Field(default_factory=dict)
