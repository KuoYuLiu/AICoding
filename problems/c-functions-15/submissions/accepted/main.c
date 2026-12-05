#include <stdio.h>

int total = 0;

void hit(int kind) {
    static int combo = 0;
    if (kind == 3) {
        total = total >= 30 ? total - 30 : 0;
        combo = 0;
        return;
    }
    total += kind == 1 ? 10 : 50;
    combo++;
    if (combo == 3) {
        total += 100;
        combo = 0;
    }
}

int main(void) {
    int n, k;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &k);
        hit(k);
    }
    printf("%d\n", total);
    return 0;
}
