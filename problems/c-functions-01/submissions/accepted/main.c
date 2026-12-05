#include <stdio.h>

int square(int x) {
    return x * x;
}

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) printf(i == 1 ? "%d" : " %d", square(i));
    printf("\n");
    return 0;
}
