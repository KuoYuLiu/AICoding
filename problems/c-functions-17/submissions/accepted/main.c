#include <stdio.h>

int apply(int a, char op, int b, int *ok) {
    *ok = 1;
    switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/':
    case '%':
        if (b == 0) {
            *ok = 0;
            return 0;
        }
        return op == '/' ? a / b : a % b;
    }
    *ok = 0;
    return 0;
}

int main(void) {
    int n, a, b, ok;
    char op;
    long long total = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d %c %d", &a, &op, &b);
        int r = apply(a, op, b, &ok);
        if (ok) {
            printf("%d\n", r);
            total += r;
        } else {
            printf("error\n");
        }
    }
    printf("%lld\n", total);
    return 0;
}
