"""Feature extraction for the password strength model.

The trained pipeline (password_strength_model.pkl) expects a DataFrame with
these columns: password, length, digit_count, upper_count, lower_count,
special_count.
"""


def extract_features(password: str) -> dict:
    """Build the feature row that the model was trained on."""
    return {
        "password": password,
        "length": len(password),
        "digit_count": sum(c.isdigit() for c in password),
        "upper_count": sum(c.isupper() for c in password),
        "lower_count": sum(c.islower() for c in password),
        "special_count": sum(not c.isalnum() for c in password),
    }
