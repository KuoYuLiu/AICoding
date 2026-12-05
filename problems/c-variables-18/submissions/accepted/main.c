#include <stdio.h>

int main(void) {
    int h1, m1, h2, m2;
    scanf("%d %d %d %d", &h1, &m1, &h2, &m2);
    int minutes = (h2 * 60 + m2) - (h1 * 60 + m1);
    int fee = 0;
    if (minutes > 30) {
        int blocks = (minutes - 30 + 29) / 30;
        fee = blocks * 20;
        if (fee > 300) fee = 300;
    }
    printf("%d\n", fee);
    return 0;
}
