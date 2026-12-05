#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            int d = i;
            if (j < d) d = j;
            if (n - 1 - i < d) d = n - 1 - i;
            if (n - 1 - j < d) d = n - 1 - j;
            printf(j == 0 ? "%d" : " %d", d + 1);
        }
        printf("\n");
    }
    return 0;
}
