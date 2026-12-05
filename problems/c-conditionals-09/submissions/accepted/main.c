#include <stdio.h>

int main(void) {
    int meters;
    scanf("%d", &meters);
    int fare = 85;
    if (meters > 1250) {
        fare += (meters - 1250 + 199) / 200 * 5;
    }
    printf("%d\n", fare);
    return 0;
}
