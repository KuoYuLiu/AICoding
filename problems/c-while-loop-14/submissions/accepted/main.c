#include <stdio.h>

int main(void) {
    long long balance, x;
    scanf("%lld", &balance);
    while (scanf("%lld", &x) == 1 && x != 0) {
        if (x % 100 != 0) printf("invalid\n");
        else if (x > balance) printf("insufficient\n");
        else {
            balance -= x;
            printf("ok %lld\n", balance);
        }
    }
    printf("final %lld\n", balance);
    return 0;
}
