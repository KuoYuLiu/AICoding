import ast

def flatten(item):
    if isinstance(item, int):
        return [item]
    result = []
    for x in item:
        result += flatten(x)
    return result

print(*flatten(ast.literal_eval(input())))
