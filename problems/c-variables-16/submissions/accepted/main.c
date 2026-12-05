#include <stdio.h>

int main(void) {
    int p, r, y;
    scanf("%d %d %d", &p, &r, &y);
    double money = p;
    for (int i = 1; i <= y; i++) {
        money = money * (1 + r / 100.0);
        printf("%.2f\n", money);
    }
    return 0;
}
