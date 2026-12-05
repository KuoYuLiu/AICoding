#include <stdio.h>

int main(void) {
    int a[100], n = 0, x;
    while (n < 100 && scanf("%d", &x) == 1 && x != -1) a[n++] = x;
    printf("%d\n", n);
    for (int i = n - 1; i >= 0; i--) printf(i == n - 1 ? "%d" : " %d", a[i]);
    printf("\n");
    return 0;
}
