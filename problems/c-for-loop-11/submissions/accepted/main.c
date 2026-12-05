#include <stdio.h>

int main(void) {
    int a, b, s, first = 1;
    scanf("%d %d %d", &a, &b, &s);
    for (int i = a; s > 0 ? i < b : i > b; i += s) {
        printf(first ? "%d" : " %d", i);
        first = 0;
    }
    printf(first ? "empty\n" : "\n");
    return 0;
}
