#include <stdio.h>
#include <string.h>

int main(void) {
    char w[101];
    scanf("%100s", w);
    int n = (int)strlen(w);
    printf("%d\n%c %c\n", n, w[0], w[n - 1]);
    return 0;
}
