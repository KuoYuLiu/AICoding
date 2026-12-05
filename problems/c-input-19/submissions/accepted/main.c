#include <stdio.h>

int main(void) {
    long long a, b;
    char op;
    while (scanf("%lld %c %lld", &a, &op, &b) == 3) {
        if ((op == '/' || op == '%') && b == 0) {
            printf("error\n");
            continue;
        }
        long long r = 0;
        switch (op) {
            case '+': r = a + b; break;
            case '-': r = a - b; break;
            case '*': r = a * b; break;
            case '/': r = a / b; break;
            default: r = a % b; break;
        }
        printf("%lld\n", r);
    }
    return 0;
}
