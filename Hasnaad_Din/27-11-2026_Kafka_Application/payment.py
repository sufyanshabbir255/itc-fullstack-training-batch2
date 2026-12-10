import random
import time


def take_payment(order):
    """Pretend to charge the customer's card."""
    if order["total"] <= 0:
        raise ValueError("total must be more than 0")
    if random.random() < 0.3:  # 30% of the time the bank is "busy"
        raise ConnectionError("bank not responding")
    return f"paid £{order['total']}"


def with_retry(func, order, max_retries, wait_seconds=1):
    """Call func(order). If it fails, try again, up to max_retries times."""
    for attempt in range(1, max_retries + 1):
        try:
            return func(order)
        except Exception as error:
            print(f"   attempt {attempt} failed: {error}")
            if attempt == max_retries:
                raise  # give up: let the caller deal with it
            time.sleep(wait_seconds)