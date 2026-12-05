#include <stdio.h>

int main(void) {
    int t;
    scanf("%d", &t);
    int days = t / 1440;
    int hours = t % 1440 / 60;
    int minutes = t % 60;
    printf("%d %d %d\n", days, hours, minutes);
    return 0;
}
