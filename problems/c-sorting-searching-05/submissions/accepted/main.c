#include <stdio.h>

int main(void) {
    int n, a[20];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    for (int i = 0; i < n - 1; i++) {
        int k = i;
        for (int j = i + 1; j < n; j++)
            if (a[j] < a[k]) k = j;
        int temp = a[i];
        a[i] = a[k];
        a[k] = temp;
        for (int j = 0; j < n; j++) printf(j == 0 ? "%d" : " %d", a[j]);
        printf("\n");
    }
    return 0;
}
