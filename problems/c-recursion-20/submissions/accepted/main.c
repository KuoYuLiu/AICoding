#include <stdio.h>

int n, k, cur[12], total = 0;

void choose(int start, int depth) {
    if (depth == k) {
        for (int i = 0; i < k; i++) printf(i == 0 ? "%d" : " %d", cur[i]);
        printf("\n");
        total++;
        return;
    }
    for (int v = start; v <= n - (k - depth) + 1; v++) {
        cur[depth] = v;
        choose(v + 1, depth + 1);
    }
}

int main(void) {
    scanf("%d %d", &n, &k);
    choose(1, 0);
    printf("%d\n", total);
    return 0;
}
