#include <stdio.h>

int main(void) {
    char op;
    long long value = 0;
    while (scanf(" %c", &op) == 1) {
        if (op == '=') {
            printf("%lld\n", value);
        } else {
            long long x;
            scanf("%lld", &x);
            value += op == '+' ? x : -x;
        }
    }
    return 0;
}
