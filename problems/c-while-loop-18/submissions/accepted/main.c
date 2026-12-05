#include <stdio.h>

int main(void) {
    int floor = 1, target, total = 0, moved = 0;
    while (scanf("%d", &target) == 1 && target != 0) {
        if (target == floor) continue;
        int d = target > floor ? target - floor : floor - target;
        moved += d;
        total += d * 3 + 10;
        floor = target;
        printf("%d %d\n", floor, total);
    }
    printf("%d\n", moved);
    return 0;
}
