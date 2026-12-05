#include <stdio.h>

int main(void) {
    char c;
    scanf(" %c", &c);
    int d = c - '0';
    printf("%d\n", d * 2);
    return 0;
}
