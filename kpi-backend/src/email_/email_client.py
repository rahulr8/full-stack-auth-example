from typing import Any

import sendgrid
from sendgrid.helpers.mail import CustomArg, Mail, Personalization, To

from src.email_.email_entity import (
    EmailRecipient,
    SendgridEmailTemplate,
    TemplateIdType,
)
from src.settings import get_settings


class EmailClient:
    def __init__(self) -> None:
        self.settings = get_settings()
        self.sg = sendgrid.SendGridAPIClient(api_key=self.settings.sendgrid.api_key)
        self.from_email = self.settings.sendgrid.from_email
        self.cached_templates: dict[TemplateIdType, SendgridEmailTemplate] = {}

    def get_active_template(self, template_id: TemplateIdType) -> SendgridEmailTemplate:
        """Make API call to get response data for the currently active version of an email template"""
        if template_id in self.cached_templates:
            return self.cached_templates[template_id]

        response = self.sg.client.templates._(  # type: ignore
            template_id
        ).get()

        if response.status_code != 200:
            raise Exception(
                f"Failed to retrieve template: {response.status_code}, {response.body}"
            )

        template_data: dict[str, Any] = response.to_dict
        versions = template_data.get("versions", [])

        # Filter for the active version
        active_version = next((v for v in versions if v["active"] == 1), None)

        if not active_version:
            raise Exception("No active version found for the given template.")

        template = SendgridEmailTemplate(**active_version)
        self.cached_templates[template_id] = template
        return template

    def send_email_template_to_recipients(
        self,
        template: SendgridEmailTemplate,
        recipients: list[EmailRecipient],
        from_email: str,
    ) -> None:
        """Use provided template id to send templated email to multiple recipients"""
        message = Mail(from_email=from_email or self.from_email)
        message.template_id = template.template_id

        # Attach personalizations to message for each recipent
        # Ensure constant personalizations from template are also attached
        for recipient in recipients:
            personalization = Personalization()
            personalization.add_to(To(recipient.email))
            personalization.dynamic_template_data = recipient.personalizations

            # For each personalization add custom arguments of template data so it is attached in webhook
            personalization.add_custom_arg(
                CustomArg("template_id", template.template_id)
            )
            personalization.add_custom_arg(CustomArg("template_name", template.name))
            message.add_personalization(personalization)

        response = self.sg.send(message)
        if not response.status_code == 202:
            raise Exception(
                f"Failed to send email: {response.status_code}, {response.body}"
            )
