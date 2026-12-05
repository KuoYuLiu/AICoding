#include <stdio.h>

int main(void) {
    char name[32];
    int price, qty;
    scanf("%31s %d %d", name, &price, &qty);
    printf("%-10s%6d\n", name, price);
    printf("x %d\n", qty);
    printf("Total:%8d\n", price * qty);
    return 0;
}
