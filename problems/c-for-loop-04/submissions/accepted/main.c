#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 2; i <= n; i += 2) printf(i == 2 ? "%d" : " %d", i);
    printf("\n");
    return 0;
}
