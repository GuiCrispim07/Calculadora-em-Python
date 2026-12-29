from calculator import calculate


def action(data):
    return {"result": calculate(data.get("a"), data.get("operation"), data.get("b"))}
