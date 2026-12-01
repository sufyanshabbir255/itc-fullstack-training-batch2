import pytest

import payment

ORDER = {"order_id": 1, "customer": "Ali", "restaurant": "Pizza Palace",
         "items": ["Margherita"], "total": 9.99}


def test_zero_total_is_rejected():
    with pytest.raises(ValueError):
        payment.take_payment({**ORDER, "total": 0})


def test_retry_works_on_third_attempt():
    attempts = []

    def flaky(order):
        attempts.append(1)
        if len(attempts) < 3:
            raise ConnectionError("bank not responding")
        return "paid"

    assert payment.with_retry(flaky, ORDER, max_retries=3, wait_seconds=0) == "paid"
    assert len(attempts) == 3


def test_retry_gives_up_after_max_retries():
    def always_fails(order):
        raise ConnectionError("bank not responding")

    with pytest.raises(ConnectionError):
        payment.with_retry(always_fails, ORDER, max_retries=3, wait_seconds=0)