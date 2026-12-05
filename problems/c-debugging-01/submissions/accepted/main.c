#include <stdio.h>

int main(void) {
    int a, b;
    scanf("%d %d", &a, &b);
    double avg = (a + b) / 2.0;
    printf("%.2f\n", avg);
    return 0;
}
