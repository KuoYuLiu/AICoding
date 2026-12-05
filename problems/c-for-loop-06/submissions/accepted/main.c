#include <stdio.h>

int main(void) {
    int a, b, k, first = 1;
    scanf("%d %d %d", &a, &b, &k);
    for (int i = a; i <= b; i++) {
        if (i % k == 0) {
            printf(first ? "%d" : " %d", i);
            first = 0;
        }
    }
    printf(first ? "none\n" : "\n");
    return 0;
}
