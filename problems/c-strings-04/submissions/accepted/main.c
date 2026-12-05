#include <stdio.h>
#include <string.h>

int main(void) {
    char a[51], b[51];
    scanf("%50s %50s", a, b);
    int c = strcmp(a, b);
    if (c == 0) printf("same\n");
    else printf("%s\n", c < 0 ? a : b);
    return 0;
}
