#include <stdio.h>

int main(void) {
    int amount, member;
    scanf("%d %d", &amount, &member);
    int limit = member ? 500 : 1000;
    int fee = amount >= limit ? 0 : 80;
    printf("%d\n", amount + fee);
    return 0;
}
