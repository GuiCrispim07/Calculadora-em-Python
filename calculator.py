"""Operações da calculadora original, adaptadas para números decimais."""
from decimal import Decimal, InvalidOperation, localcontext


def number(value):
    if not isinstance(value, str) or len(value) > 80:
        raise ValueError("Número inválido.")
    try:
        result = Decimal(value.replace(",", "."))
    except InvalidOperation:
        raise ValueError("Número inválido.") from None
    if not result.is_finite() or (result and not -100 <= result.adjusted() <= 100):
        raise ValueError("Número fora do limite.")
    return result


def calculate(a, operation, b):
    a, b = number(a), number(b)
    with localcontext() as context:
        context.prec = 16
        if operation == "+":
            result = a + b
        elif operation == "-":
            result = a - b
        elif operation == "*":
            result = a * b
        elif operation == "/":
            if b == 0:
                raise ValueError("Não é possível dividir por zero.")
            result = a / b
        else:
            raise ValueError("Operação inválida.")
        if result and not -100 <= result.adjusted() <= 100:
            raise ValueError("Resultado fora do limite.")
        return str(result.normalize()) if result else "0"
