#include <stdio.h>

int main(void) {
    int n, a[1000], shifts = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    for (int i = 1; i < n; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
            shifts++;
        }
        a[j + 1] = key;
    }
    for (int i = 0; i < n; i++) printf(i == 0 ? "%d" : " %d", a[i]);
    printf("\n%d\n", shifts);
    return 0;
}
