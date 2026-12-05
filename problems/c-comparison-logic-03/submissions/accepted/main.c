#include <stdio.h>

int main(void) {
    int d;
    scanf("%d", &d);
    printf((d == 6 || d == 7) ? "weekend\n" : "weekday\n");
    return 0;
}
