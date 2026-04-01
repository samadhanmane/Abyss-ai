"""
Email service using Resend.
Handles verification emails and password reset emails.
"""
import logging
import resend
from backend.core.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()


def _init_resend():
    if settings.RESEND_API_KEY:
        resend.api_key = settings.RESEND_API_KEY


def send_verification_email(to_email: str, name: str, token: str):
    """Send email verification link."""
    _init_resend()
    verify_url = f"{settings.FRONTEND_URL}/verify-email?token={token}"

    try:
        resend.Emails.send({
            "from": settings.RESEND_FROM_EMAIL,
            "to": [to_email],
            "subject": "Verify your Abyss account",
            "html": f"""
            <div style="font-family: 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #051520; color: #CAF0F8; border-radius: 16px;">
                <h1 style="font-size: 24px; font-weight: 300; letter-spacing: 0.15em; color: #00B4D8; margin-bottom: 8px;">ABYSS</h1>
                <p style="color: #1B6CA8; font-size: 11px; letter-spacing: 0.1em; margin-bottom: 24px;">AI DUE DILIGENCE</p>
                <p style="font-size: 15px; color: #90E0EF;">Hi {name},</p>
                <p style="font-size: 14px; color: #90E0EF; line-height: 1.6;">
                    Welcome to Abyss. Click below to verify your email and start analyzing documents.
                </p>
                <a href="{verify_url}"
                   style="display: inline-block; margin: 24px 0; padding: 12px 32px; background: #00B4D8;
                          color: #051520; text-decoration: none; border-radius: 999px; font-weight: 600;
                          font-size: 14px;">
                    Verify Email
                </a>
                <p style="font-size: 12px; color: #1B6CA8; margin-top: 16px;">
                    Or copy this link: <span style="color: #48CAE4;">{verify_url}</span>
                </p>
                <hr style="border: none; height: 1px; background: rgba(0,180,216,0.2); margin: 24px 0;" />
                <p style="font-size: 11px; color: #1B6CA8;">
                    If you didn't create an account, ignore this email.
                </p>
            </div>
            """,
        })
        logger.info(f"Verification email sent to {to_email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send verification email: {e}")
        return False


def send_reset_email(to_email: str, name: str, token: str):
    """Send password reset link."""
    _init_resend()
    reset_url = f"{settings.FRONTEND_URL}/reset-password?token={token}"

    try:
        resend.Emails.send({
            "from": settings.RESEND_FROM_EMAIL,
            "to": [to_email],
            "subject": "Reset your Abyss password",
            "html": f"""
            <div style="font-family: 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #051520; color: #CAF0F8; border-radius: 16px;">
                <h1 style="font-size: 24px; font-weight: 300; letter-spacing: 0.15em; color: #00B4D8; margin-bottom: 8px;">ABYSS</h1>
                <p style="color: #1B6CA8; font-size: 11px; letter-spacing: 0.1em; margin-bottom: 24px;">AI DUE DILIGENCE</p>
                <p style="font-size: 15px; color: #90E0EF;">Hi {name},</p>
                <p style="font-size: 14px; color: #90E0EF; line-height: 1.6;">
                    We received a request to reset your password. Click below to set a new one.
                    This link expires in 1 hour.
                </p>
                <a href="{reset_url}"
                   style="display: inline-block; margin: 24px 0; padding: 12px 32px; background: #00B4D8;
                          color: #051520; text-decoration: none; border-radius: 999px; font-weight: 600;
                          font-size: 14px;">
                    Reset Password
                </a>
                <p style="font-size: 12px; color: #1B6CA8; margin-top: 16px;">
                    Or copy this link: <span style="color: #48CAE4;">{reset_url}</span>
                </p>
                <hr style="border: none; height: 1px; background: rgba(0,180,216,0.2); margin: 24px 0;" />
                <p style="font-size: 11px; color: #1B6CA8;">
                    If you didn't request this, ignore this email. Your password won't change.
                </p>
            </div>
            """,
        })
        logger.info(f"Reset email sent to {to_email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send reset email: {e}")
        return False
