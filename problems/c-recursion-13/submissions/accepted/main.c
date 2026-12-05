#include <stdio.h>

int n, used[7], cur[7];

void permute(int k) {
    if (k == n) {
        for (int i = 0; i < n; i++) printf(i == 0 ? "%d" : " %d", cur[i]);
        printf("\n");
        return;
    }
    for (int v = 1; v <= n; v++) {
        if (used[v]) continue;
        used[v] = 1;
        cur[k] = v;
        permute(k + 1);
        used[v] = 0;
    }
}

int main(void) {
    scanf("%d", &n);
    permute(0);
    return 0;
}
