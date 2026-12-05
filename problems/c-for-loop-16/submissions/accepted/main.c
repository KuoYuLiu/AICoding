#include <stdio.h>

int main(void) {
    int a, b, best = 0, bestSteps = -1;
    scanf("%d %d", &a, &b);
    for (int x = a; x <= b; x++) {
        long long v = x;
        int steps = 0;
        for (; v != 1; steps++) v = v % 2 == 0 ? v / 2 : 3 * v + 1;
        if (steps > bestSteps) {
            bestSteps = steps;
            best = x;
        }
    }
    printf("%d %d\n", best, bestSteps);
    return 0;
}
