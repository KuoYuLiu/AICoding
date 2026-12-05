#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = n; i >= 1; i--) printf(i == n ? "%d" : " %d", i);
    printf("\nGo!\n");
    return 0;
}
