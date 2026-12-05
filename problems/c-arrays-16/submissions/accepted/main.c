#include <stdio.h>

int main(void) {
    int n, a[1000];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    for (int i = 0; i < n; i++) {
        int rank = 1;
        for (int j = 0; j < n; j++)
            if (a[j] > a[i]) rank++;
        printf(i == 0 ? "%d" : " %d", rank);
    }
    printf("\n");
    return 0;
}
