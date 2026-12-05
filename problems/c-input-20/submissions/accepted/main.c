#include <stdio.h>

int main(void) {
    int id, a, b, c;
    char name[64];
    int bestId = -1;
    double bestAvg = -1;
    while (scanf("%d,%63[^,],%d,%d,%d", &id, name, &a, &b, &c) == 5) {
        double avg = (a + b + c) / 3.0;
        printf("%d %.1f\n", id, avg);
        if (avg > bestAvg) {
            bestAvg = avg;
            bestId = id;
        }
    }
    printf("%d\n", bestId);
    return 0;
}
