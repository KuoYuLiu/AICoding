#include <stdio.h>

void line(int n, char c) {
    for (int i = 0; i < n; i++) putchar(c);
    putchar('\n');
}

int main(void) {
    int n;
    char c;
    scanf("%d %c", &n, &c);
    line(n, c);
    printf("Title\n");
    line(n, c);
    return 0;
}
