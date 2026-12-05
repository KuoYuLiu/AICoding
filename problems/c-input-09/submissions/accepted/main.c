#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    char best[32] = "";
    int bestScore = -1;
    for (int i = 0; i < n; i++) {
        char name[32];
        int s;
        scanf("%31s %d", name, &s);
        if (s > bestScore) {
            bestScore = s;
            sprintf(best, "%s", name);
        }
    }
    printf("%s\n", best);
    return 0;
}
