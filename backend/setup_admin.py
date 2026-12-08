"""Run locally to manage the storefront administrator in the hosted Django database."""
import getpass
import os
import secrets
import ssl

from django.contrib.auth import get_user_model
from django.core.management import call_command, CommandError
from psycopg.conninfo import conninfo_to_dict


def configure_database(url):
    if not url.startswith(("postgresql://", "postgres://")):
        raise ValueError("Enter the external PostgreSQL URL for the storefront database.")
    params = conninfo_to_dict(url)
    if not all(params.get(key) for key in ("host", "dbname", "user", "password")):
        raise ValueError("The database URL must include host, database, user and password.")
    from django.conf import settings
    settings.DATABASES = {"default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": params["dbname"],
        "HOST": params["host"],
        "PORT": params.get("port", "5432"),
        "USER": params["user"],
        "PASSWORD": params["password"],
        "OPTIONS": {"sslmode": "verify-full", "sslrootcert": ssl.get_default_verify_paths().cafile or "system", "connect_timeout": 10},
    }}


def manage_account(username):
    user = get_user_model().objects.filter(username=username).first()
    if user is None:
        call_command("createsuperuser", username=username)
    elif user.is_active and (user.is_staff or user.is_superuser):
        call_command("changepassword", username)
    else:
        raise CommandError("That username belongs to an inactive or non-admin account. Choose another username.")


if __name__ == "__main__":
    import django
    import sys

    if not sys.stdin.isatty():
        sys.exit("Run this command in an interactive terminal.")
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    os.environ["DJANGO_SECRET_KEY"] = secrets.token_urlsafe(64)
    try:
        configure_database(getpass.getpass("External PostgreSQL URL (hidden): ").strip())
        django.setup()
        username = input("Admin username to create or reset: ").strip()
        if not username:
            raise CommandError("Enter an admin username.")
        manage_account(username)
    except (CommandError, ValueError) as exc:
        sys.exit(str(exc))
