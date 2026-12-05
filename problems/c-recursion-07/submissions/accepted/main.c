#include <stdio.h>

void printRev(const char *s) {
    if (*s == '\0') return;
    printRev(s + 1);
    putchar(*s);
}

int main(void) {
    char w[1001];
    scanf("%1000s", w);
    printRev(w);
    printf("\n");
    return 0;
}
